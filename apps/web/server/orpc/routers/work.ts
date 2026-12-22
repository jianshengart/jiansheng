import { db } from '@jiansheng/shared/db';
import { works, workSeries } from '@jiansheng/shared/schema';
import { desc, eq } from 'drizzle-orm';
import z from 'zod';

import { toPublicImages } from '../../utils/images';
import { publicQueryProcedure } from '../orpc';

/** Works as shown inside a series: just the id and a cover image, newest first. */
const workPreview = {
  columns: { id: true },
  orderBy: desc(works.id),
  with: {
    images: {
      columns: { s3FileId: true },
      limit: 1,
    },
  },
} as const;

export const workRouter = {
  listSeries: publicQueryProcedure.handler(async () => {
    const seriesList = await db.query.workSeries.findMany({
      orderBy: [desc(workSeries.id)],
      with: {
        works: { ...workPreview, limit: 4 },
      },
    });

    return seriesList.map((series) => ({
      ...series,
      works: series.works.map((work) => ({ ...work, images: toPublicImages(work.images) })),
    }));
  }),

  getSeries: publicQueryProcedure
    .input(
      z.object({
        id: z.number().int().positive(),
      }),
    )
    .handler(async ({ input }) => {
      const series = await db.query.workSeries.findFirst({
        where: eq(workSeries.id, input.id),
        with: {
          works: workPreview,
        },
      });

      if (!series) {
        return null;
      }

      return {
        ...series,
        works: series.works.map((work) => ({ ...work, images: toPublicImages(work.images) })),
      };
    }),

  get: publicQueryProcedure
    .input(
      z.object({
        id: z.number().int().positive(),
      }),
    )
    .handler(async ({ input }) => {
      const work = await db.query.works.findFirst({
        where: eq(works.id, input.id),
        with: {
          images: true,
          series: true,
        },
      });

      if (!work) {
        return null;
      }

      return { ...work, images: toPublicImages(work.images) };
    }),
};
