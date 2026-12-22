import { db } from '@jiansheng/shared/db';
import { artActivities } from '@jiansheng/shared/schema';
import { desc } from 'drizzle-orm';

import { toPublicImages } from '../../utils/images';
import { publicQueryProcedure } from '../orpc';

export const artActivityRouter = {
  list: publicQueryProcedure.handler(async () => {
    const activities = await db.query.artActivities.findMany({
      orderBy: [desc(artActivities.date), desc(artActivities.id)],
      with: {
        images: true,
      },
    });

    return activities.map((activity) => ({
      ...activity,
      images: toPublicImages(activity.images),
    }));
  }),
};
