// Plain values shared by server and browser code. Keep this file free of server-only imports.

/** Currency used for every product price, lowercase as Stripe expects. */
export const DEFAULT_CURRENCY = 'cad';

export const SHIPPING_STATUSES = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
] as const;
export type ShippingStatus = (typeof SHIPPING_STATUSES)[number];

/** Pages whose content is edited in the admin app and rendered by the web app. */
export const PAGE_SLUGS = ['about', 'contact'] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];
