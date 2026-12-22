import { db } from '@jiansheng/shared/db';
import { s3 } from '@jiansheng/shared/s3';
import { artActivities, artActivityImages } from '@jiansheng/shared/schema';
import { ORPCError } from '@orpc/server';
import { desc, eq, inArray } from 'drizzle-orm';
import z from 'zod';

import { firstRow } from '../../utils/firstRow';
import { createImageUpload, withImageUrls } from '../../utils/images';
import { triggerVercelBuild } from '../../utils/vercelBuild';
import { protectedProcedure } from '../orpc';
import { createImageInput, idInput, idSchema, optionalLongText, requiredText } from '../schemas';

const artActivityInput = z.object({
  title: requiredText,
  description: optionalLongText,
  markdown: z.string().nullish(),
  date: z.date().nullish(),
  /** Uploaded images to attach. Images already attached are kept. */
  imageIds: z.array(idSchema).default([]),
});

export const artActivityRouter = {
  list: protectedProcedure.handler(async () => {
    const activities = await db.query.artActivities.findMany({
      orderBy: [desc(artActivities.date), desc(artActivities.id)],
      with: {
        images: true,
      },
    });

    return activities.map((activity) => ({ ...activity, images: withImageUrls(activity.images) }));
  }),

  create: protectedProcedure.input(artActivityInput).handler(async ({ input }) => {
    const { imageIds, ...values } = input;

    const activity = await db.transaction(async (tx) => {
      const created = firstRow(
        await tx.insert(artActivities).values(values).returning({ id: artActivities.id }),
      );
      await tx
        .update(artActivityImages)
        .set({ activityId: created.id })
        .where(inArray(artActivityImages.id, imageIds));

      return created;
    });

    await triggerVercelBuild();

    return activity;
  }),

  update: protectedProcedure
    .input(artActivityInput.extend(idInput.shape))
    .handler(async ({ input }) => {
      const { id, imageIds, ...values } = input;

      await db.transaction(async (tx) => {
        await tx.update(artActivities).set(values).where(eq(artActivities.id, id));
        await tx
          .update(artActivityImages)
          .set({ activityId: id })
          .where(inArray(artActivityImages.id, imageIds));
      });

      await triggerVercelBuild();
    }),

  delete: protectedProcedure.input(idInput).handler(async ({ input }) => {
    const activity = await db.query.artActivities.findFirst({
      where: eq(artActivities.id, input.id),
      with: {
        images: true,
      },
    });

    if (!activity) {
      throw new ORPCError('NOT_FOUND', { message: '活动未找到' });
    }

    await db.delete(artActivities).where(eq(artActivities.id, input.id));
    await s3.deleteFiles(activity.images.map((image) => image.s3FileId));

    await triggerVercelBuild();
  }),

  createImage: protectedProcedure.input(createImageInput).handler(async ({ input }) => {
    const { s3FileId, uploadUrl } = await createImageUpload();
    const image = firstRow(
      await db
        .insert(artActivityImages)
        .values({ s3FileId, fileName: input.fileName })
        .returning({ id: artActivityImages.id }),
    );

    return { id: image.id, url: uploadUrl };
  }),

  deleteImage: protectedProcedure.input(idInput).handler(async ({ input }) => {
    const [image] = await db
      .delete(artActivityImages)
      .where(eq(artActivityImages.id, input.id))
      .returning();

    if (!image) {
      throw new ORPCError('NOT_FOUND', { message: '图片未找到' });
    }

    await s3.deleteFiles([image.s3FileId]);

    await triggerVercelBuild();
  }),
};
