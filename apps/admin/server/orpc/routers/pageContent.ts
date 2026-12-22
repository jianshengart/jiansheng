import { PAGE_SLUGS } from '@jiansheng/shared/constants';
import { db } from '@jiansheng/shared/db';
import { ensureDefaultPages } from '@jiansheng/shared/pageContent';
import { pageContents } from '@jiansheng/shared/schema';
import { inArray } from 'drizzle-orm';
import z from 'zod';

import { triggerVercelBuild } from '../../utils/vercelBuild';
import { protectedProcedure } from '../orpc';
import { optionalLongText, requiredText } from '../schemas';

export const pageContentRouter = {
  list: protectedProcedure.handler(async () => {
    await ensureDefaultPages();

    return await db.query.pageContents.findMany({
      where: inArray(pageContents.slug, PAGE_SLUGS),
    });
  }),

  upsert: protectedProcedure
    .input(
      z.object({
        slug: z.enum(PAGE_SLUGS),
        title: requiredText,
        description: optionalLongText,
        markdown: z.string().min(1),
      }),
    )
    .handler(async ({ input }) => {
      const { slug, ...values } = input;

      await db
        .insert(pageContents)
        .values({ slug, ...values })
        .onConflictDoUpdate({
          target: pageContents.slug,
          set: { ...values, updatedAt: new Date() },
        });

      await triggerVercelBuild();
    }),
};
