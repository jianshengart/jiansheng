import { db } from '@jiansheng/shared/db';
import { s3 } from '@jiansheng/shared/s3';
import { workImages, works, workSeries } from '@jiansheng/shared/schema';
import { ORPCError } from '@orpc/server';
import { desc, eq, inArray } from 'drizzle-orm';
import z from 'zod';

import { firstRow } from '../../utils/firstRow';
import { createImageUpload, withImageUrls } from '../../utils/images';
import { protectedProcedure } from '../orpc';
import {
  createImageInput,
  idInput,
  idSchema,
  optionalLongText,
  optionalText,
  requiredText,
} from '../schemas';

const seriesInput = z.object({
  title: requiredText,
  titleEnglish: optionalText,
  description: optionalLongText,
});

const workInput = z.object({
  title: requiredText,
  titleEnglish: optionalText,
  description: optionalLongText,
  seriesId: idSchema.nullish(),
  year: z.number().int().positive().nullish(),
  material: optionalText,
  dimensions: optionalText,
  /** Uploaded images to attach. Images already attached are kept. */
  imageIds: z.array(idSchema).default([]),
});

export const workRouter = {
  createSeries: protectedProcedure.input(seriesInput).handler(async ({ input }) => {
    return firstRow(await db.insert(workSeries).values(input).returning());
  }),

  updateSeries: protectedProcedure
    .input(seriesInput.extend(idInput.shape))
    .handler(async ({ input }) => {
      const { id, ...values } = input;

      await db.update(workSeries).set(values).where(eq(workSeries.id, id));
    }),

  deleteSeries: protectedProcedure.input(idInput).handler(async ({ input }) => {
    await db.delete(workSeries).where(eq(workSeries.id, input.id));
  }),

  listSeries: protectedProcedure.handler(async () => {
    return await db.query.workSeries.findMany({
      orderBy: [desc(workSeries.id)],
    });
  }),

  create: protectedProcedure.input(workInput).handler(async ({ input }) => {
    const { imageIds, ...values } = input;

    await db.transaction(async (tx) => {
      const work = firstRow(await tx.insert(works).values(values).returning({ id: works.id }));
      await tx.update(workImages).set({ workId: work.id }).where(inArray(workImages.id, imageIds));
    });
  }),

  update: protectedProcedure.input(workInput.extend(idInput.shape)).handler(async ({ input }) => {
    const { id, imageIds, ...values } = input;

    await db.transaction(async (tx) => {
      await tx.update(works).set(values).where(eq(works.id, id));
      await tx.update(workImages).set({ workId: id }).where(inArray(workImages.id, imageIds));
    });
  }),

  delete: protectedProcedure.input(idInput).handler(async ({ input }) => {
    const work = await db.query.works.findFirst({
      where: eq(works.id, input.id),
      with: {
        images: true,
      },
    });

    if (!work) {
      throw new ORPCError('NOT_FOUND', { message: '作品未找到' });
    }

    await db.delete(works).where(eq(works.id, input.id));
    await s3.deleteFiles(work.images.map((image) => image.s3FileId));
  }),

  list: protectedProcedure.handler(async () => {
    const workList = await db.query.works.findMany({
      orderBy: [desc(works.id)],
      with: {
        images: true,
      },
    });

    return workList.map((work) => ({ ...work, images: withImageUrls(work.images) }));
  }),

  listIdAndTitle: protectedProcedure.handler(async () => {
    return await db.query.works.findMany({
      columns: {
        id: true,
        title: true,
        titleEnglish: true,
      },
    });
  }),

  createImage: protectedProcedure.input(createImageInput).handler(async ({ input }) => {
    const { s3FileId, uploadUrl } = await createImageUpload();
    const image = firstRow(
      await db
        .insert(workImages)
        .values({ s3FileId, fileName: input.fileName })
        .returning({ id: workImages.id }),
    );

    return { id: image.id, url: uploadUrl };
  }),

  deleteImage: protectedProcedure.input(idInput).handler(async ({ input }) => {
    const [image] = await db.delete(workImages).where(eq(workImages.id, input.id)).returning();

    if (!image) {
      throw new ORPCError('NOT_FOUND', { message: '图片未找到' });
    }

    await s3.deleteFiles([image.s3FileId]);
  }),
};
