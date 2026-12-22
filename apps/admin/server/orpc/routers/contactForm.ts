import { db } from '@jiansheng/shared/db';
import { contactForms } from '@jiansheng/shared/schema';
import { desc, eq, not } from 'drizzle-orm';

import { protectedProcedure } from '../orpc';
import { idInput } from '../schemas';

export const contactFormRouter = {
  list: protectedProcedure.handler(async () => {
    return await db.query.contactForms.findMany({
      orderBy: [desc(contactForms.createdAt)],
    });
  }),

  toggleRead: protectedProcedure.input(idInput).handler(async ({ input }) => {
    await db
      .update(contactForms)
      .set({ unread: not(contactForms.unread) })
      .where(eq(contactForms.id, input.id));
  }),

  toggleStarred: protectedProcedure.input(idInput).handler(async ({ input }) => {
    await db
      .update(contactForms)
      .set({ starred: not(contactForms.starred) })
      .where(eq(contactForms.id, input.id));
  }),
};
