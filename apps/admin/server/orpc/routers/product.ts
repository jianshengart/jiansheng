import { DEFAULT_CURRENCY } from '@jiansheng/shared/constants';
import { db } from '@jiansheng/shared/db';
import { s3 } from '@jiansheng/shared/s3';
import { productImages, products } from '@jiansheng/shared/schema';
import { stripe } from '@jiansheng/shared/stripe';
import { ORPCError } from '@orpc/server';
import { desc, eq, inArray } from 'drizzle-orm';
import z from 'zod';

import { firstRow } from '../../utils/firstRow';
import { createImageUpload, withImageUrls } from '../../utils/images';
import { protectedProcedure } from '../orpc';
import { createImageInput, idInput, idSchema, optionalLongText, requiredText } from '../schemas';

const productInput = z.object({
  name: requiredText,
  description: optionalLongText,
  workId: idSchema.nullish(),
  active: z.boolean().optional(),
  /** Price in the currency's smallest unit, e.g. cents. */
  unitAmount: z.number().int().nonnegative(),
  metadata: z.record(z.string(), z.string()).optional(),
  /** Uploaded images to attach. Images already attached are kept. */
  imageIds: z.array(idSchema).default([]),
});

async function syncStripeProductImages(productId: number, stripeProductId: string) {
  const images = await db.query.productImages.findMany({
    where: eq(productImages.productId, productId),
  });

  await stripe.products.update(stripeProductId, {
    images: images.map((image) => s3.getFileUrl(image.s3FileId)),
  });
}

/** Archives a price that is no longer referenced. Failing to do so does not affect checkout. */
async function archiveStripePrice(stripePriceId: string) {
  try {
    await stripe.prices.update(stripePriceId, { active: false });
  } catch (error) {
    console.error(`Failed to archive Stripe price ${stripePriceId}:`, error);
  }
}

export const productRouter = {
  create: protectedProcedure.input(productInput).handler(async ({ input }) => {
    const { imageIds, metadata, ...values } = input;

    const stripeProduct = await stripe.products.create({
      name: input.name,
      description: input.description || undefined,
      active: input.active,
      metadata,
    });

    const stripePrice = await stripe.prices.create({
      product: stripeProduct.id,
      unit_amount: input.unitAmount,
      currency: DEFAULT_CURRENCY,
      active: input.active,
    });

    let product: typeof products.$inferSelect;

    try {
      product = await db.transaction(async (tx) => {
        const created = firstRow(
          await tx
            .insert(products)
            .values({
              ...values,
              stripeProductId: stripeProduct.id,
              stripePriceId: stripePrice.id,
              currency: DEFAULT_CURRENCY,
              metadata: metadata && JSON.stringify(metadata),
            })
            .returning(),
        );
        await tx
          .update(productImages)
          .set({ productId: created.id })
          .where(inArray(productImages.id, imageIds));

        return created;
      });
    } catch (error) {
      // Stripe objects cannot be rolled back with the transaction, so archive them instead
      await stripe.prices.update(stripePrice.id, { active: false });
      await stripe.products.update(stripeProduct.id, { active: false });
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: '商品创建失败', cause: error });
    }

    if (imageIds.length) {
      await syncStripeProductImages(product.id, stripeProduct.id);
    }

    return product;
  }),

  update: protectedProcedure
    .input(productInput.partial().extend(idInput.shape))
    .handler(async ({ input }) => {
      const { id, imageIds = [], metadata, ...values } = input;

      const existing = await db.query.products.findFirst({
        where: eq(products.id, id),
      });

      if (!existing) {
        throw new ORPCError('NOT_FOUND', { message: '商品未找到' });
      }

      const active = input.active ?? existing.active;
      const unitAmount = input.unitAmount ?? existing.unitAmount;

      if (unitAmount === null) {
        throw new ORPCError('BAD_REQUEST', { message: '请输入价格' });
      }

      await stripe.products.update(existing.stripeProductId, {
        name: input.name,
        // Stripe clears the description when given an empty string
        description: input.description === null ? '' : input.description,
        active: input.active,
        metadata,
      });

      // The amount and currency of a Stripe price are immutable, so changing either needs a new one
      let stripePriceId = existing.stripePriceId;
      if (
        !stripePriceId ||
        unitAmount !== existing.unitAmount ||
        existing.currency !== DEFAULT_CURRENCY
      ) {
        const stripePrice = await stripe.prices.create({
          product: existing.stripeProductId,
          unit_amount: unitAmount,
          currency: DEFAULT_CURRENCY,
          active,
        });
        stripePriceId = stripePrice.id;
      } else {
        await stripe.prices.update(stripePriceId, { active });
      }

      await db.transaction(async (tx) => {
        await tx
          .update(products)
          .set({
            ...values,
            stripePriceId,
            currency: DEFAULT_CURRENCY,
            metadata: metadata && JSON.stringify(metadata),
          })
          .where(eq(products.id, id));
        await tx
          .update(productImages)
          .set({ productId: id })
          .where(inArray(productImages.id, imageIds));
      });

      if (existing.stripePriceId && existing.stripePriceId !== stripePriceId) {
        await archiveStripePrice(existing.stripePriceId);
      }

      if (imageIds.length) {
        await syncStripeProductImages(id, existing.stripeProductId);
      }
    }),

  delete: protectedProcedure.input(idInput).handler(async ({ input }) => {
    const existing = await db.query.products.findFirst({
      where: eq(products.id, input.id),
      with: {
        images: true,
      },
    });

    if (!existing) {
      throw new ORPCError('NOT_FOUND', { message: '商品未找到' });
    }

    if (existing.stripePriceId) {
      await stripe.prices.update(existing.stripePriceId, { active: false });
    }
    await stripe.products.update(existing.stripeProductId, { active: false });

    await db.delete(products).where(eq(products.id, input.id));
    await s3.deleteFiles(existing.images.map((image) => image.s3FileId));
  }),

  list: protectedProcedure.handler(async () => {
    const productList = await db.query.products.findMany({
      orderBy: [desc(products.id)],
      with: {
        images: true,
      },
    });

    return productList.map((product) => ({ ...product, images: withImageUrls(product.images) }));
  }),

  createImage: protectedProcedure.input(createImageInput).handler(async ({ input }) => {
    const { s3FileId, uploadUrl } = await createImageUpload();
    const image = firstRow(
      await db
        .insert(productImages)
        .values({ s3FileId, fileName: input.fileName })
        .returning({ id: productImages.id }),
    );

    return { id: image.id, url: uploadUrl };
  }),

  deleteImage: protectedProcedure.input(idInput).handler(async ({ input }) => {
    const image = await db.query.productImages.findFirst({
      where: eq(productImages.id, input.id),
      with: {
        product: true,
      },
    });

    if (!image) {
      throw new ORPCError('NOT_FOUND', { message: '图片未找到' });
    }

    await db.delete(productImages).where(eq(productImages.id, input.id));

    if (image.product) {
      await syncStripeProductImages(image.product.id, image.product.stripeProductId);
    }

    await s3.deleteFiles([image.s3FileId]);
  }),
};
