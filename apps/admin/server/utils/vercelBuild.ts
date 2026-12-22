import { env } from '@jiansheng/shared/env';

/**
 * Triggers the Vercel build hook to update pre-rendered pages. Call it after the content change is
 * committed, so the build reads the new data. A failed trigger is logged, since the change itself
 * has been saved.
 */
export async function triggerVercelBuild() {
  if (!env.VERCEL_BUILD_HOOK_URL) return;

  try {
    const response = await fetch(env.VERCEL_BUILD_HOOK_URL, { method: 'POST' });
    if (!response.ok) {
      console.error(`Vercel build hook responded with ${response.status}`);
    }
  } catch (error) {
    console.error('Failed to trigger Vercel build hook:', error);
  }
}
