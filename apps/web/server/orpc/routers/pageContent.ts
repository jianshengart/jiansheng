import { PAGE_SLUGS } from '@jiansheng/shared/constants';
import { db } from '@jiansheng/shared/db';
import { ensureDefaultPages } from '@jiansheng/shared/pageContent';
import { pageContents } from '@jiansheng/shared/schema';
import { eq } from 'drizzle-orm';
import z from 'zod';

import { publicQueryProcedure } from '../orpc';

export const pageContentRouter = {
  getBySlug: publicQueryProcedure
    .input(
      z.object({
        slug: z.enum(PAGE_SLUGS),
      }),
    )
    .handler(async ({ input }) => {
      await ensureDefaultPages();

      return await db.query.pageContents.findFirst({
        where: eq(pageContents.slug, input.slug),
      });
    }),
};
