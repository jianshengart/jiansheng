import { getRequestFingerprint } from 'h3';
import type { H3Event } from 'h3';

export async function createContext(event: H3Event) {
  // Behind a proxy (such as Vercel) the socket address is the proxy's, so without
  // x-forwarded-for every visitor would share one rate limit.
  const fingerprint = (await getRequestFingerprint(event, { xForwardedFor: true })) ?? '127.0.0.1';

  return {
    fingerprint,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
