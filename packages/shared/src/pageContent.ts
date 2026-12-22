import { inArray } from 'drizzle-orm';

import { PAGE_SLUGS } from './constants';
import type { PageSlug } from './constants';
import { db } from './db';
import { pageContents } from './schema';

const defaultPageContent: Record<
  PageSlug,
  { title: string; description: string; markdown: string }
> = {
  about: {
    title: 'About',
    description: 'Learn more about Zhang Jiansheng and his art practice.',
    markdown: '# About\n\nThis page is currently being updated.',
  },
  contact: {
    title: 'Contact',
    description: 'Get in touch with Zhang Jiansheng Art for inquiries and collaborations.',
    markdown: `### Contact Me

I'd love to hear from you! Whether you have a project you'd like to discuss, a collaboration opportunity, or just want to say hello, feel free to reach out. I'm always interested in exploring new ideas and connecting with like-minded people.`,
  },
};

/** Inserts placeholder content for any editable page that has no row yet. */
export async function ensureDefaultPages() {
  const existing = await db.query.pageContents.findMany({
    columns: { slug: true },
    where: inArray(pageContents.slug, PAGE_SLUGS),
  });

  const existingSlugs = new Set(existing.map((item) => item.slug));
  const missingSlugs = PAGE_SLUGS.filter((slug) => !existingSlugs.has(slug));

  if (!missingSlugs.length) {
    return;
  }

  await db
    .insert(pageContents)
    .values(missingSlugs.map((slug) => ({ slug, ...defaultPageContent[slug] })))
    .onConflictDoNothing();
}
