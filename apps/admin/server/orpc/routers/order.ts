import { SHIPPING_STATUSES } from '@jiansheng/shared/constants';
import { db } from '@jiansheng/shared/db';
import { orderShipments } from '@jiansheng/shared/schema';
import { stripe } from '@jiansheng/shared/stripe';
import { eq, inArray } from 'drizzle-orm';
import type Stripe from 'stripe';
import z from 'zod';

import { protectedProcedure } from '../orpc';
import { optionalLongText, optionalText } from '../schemas';

function formatAddress(address: Stripe.Address): string {
  return [
    address.line1,
    address.line2,
    address.city,
    address.state,
    address.postal_code,
    address.country,
  ]
    .filter(Boolean)
    .join(', ');
}

/** Combines a Stripe session (with `line_items` and `customer` expanded) and its shipment. */
function toOrder(
  session: Stripe.Checkout.Session,
  shipment: typeof orderShipments.$inferSelect | undefined,
) {
  const customer = session.customer as Stripe.Customer | null;
  const shipping = session.collected_information?.shipping_details;

  return {
    id: session.id,
    amountTotal: session.amount_total,
    currency: session.currency,
    status: session.payment_status,
    customerEmail: session.customer_details?.email ?? customer?.email ?? null,
    customerName: session.customer_details?.name ?? shipping?.name ?? null,
    shippingAddress: shipping?.address ? formatAddress(shipping.address) : null,
    lineItems: (session.line_items?.data ?? []).map((item) => ({
      description: item.description,
      quantity: item.quantity,
      amountTotal: item.amount_total,
    })),
    shippingStatus: shipment?.shippingStatus ?? 'pending',
    trackingNumber: shipment?.trackingNumber ?? null,
    carrier: shipment?.carrier ?? null,
    notes: shipment?.notes ?? null,
    shippedAt: shipment?.shippedAt ?? null,
    deliveredAt: shipment?.deliveredAt ?? null,
    createdAt: new Date(session.created * 1000),
  };
}

export const orderRouter = {
  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().int().min(1).max(100).default(25),
        startingAfter: z.string().optional(),
      }),
    )
    .handler(async ({ input }) => {
      const sessions = await stripe.checkout.sessions.list({
        limit: input.limit,
        starting_after: input.startingAfter,
        status: 'complete',
        expand: ['data.line_items', 'data.customer'],
      });

      const shipments = await db.query.orderShipments.findMany({
        where: inArray(
          orderShipments.stripeSessionId,
          sessions.data.map((session) => session.id),
        ),
      });
      const shipmentMap = new Map(shipments.map((s) => [s.stripeSessionId, s]));

      return {
        orders: sessions.data.map((session) => toOrder(session, shipmentMap.get(session.id))),
        hasMore: sessions.has_more,
        lastId: sessions.data.at(-1)?.id ?? null,
      };
    }),

  get: protectedProcedure.input(z.object({ id: z.string().min(1) })).handler(async ({ input }) => {
    const [session, shipment] = await Promise.all([
      stripe.checkout.sessions.retrieve(input.id, { expand: ['line_items', 'customer'] }),
      db.query.orderShipments.findFirst({
        where: eq(orderShipments.stripeSessionId, input.id),
      }),
    ]);

    return toOrder(session, shipment);
  }),

  updateShipping: protectedProcedure
    .input(
      z.object({
        stripeSessionId: z.string().min(1),
        shippingStatus: z.enum(SHIPPING_STATUSES),
        trackingNumber: optionalText,
        carrier: optionalText,
        notes: optionalLongText,
      }),
    )
    .handler(async ({ input }) => {
      const { stripeSessionId, ...values } = input;

      const existing = await db.query.orderShipments.findFirst({
        where: eq(orderShipments.stripeSessionId, stripeSessionId),
      });

      // Record when each status was first reached, and keep it if the status changes later
      const now = new Date();
      const shipment = {
        ...values,
        shippedAt: existing?.shippedAt ?? (input.shippingStatus === 'shipped' ? now : null),
        deliveredAt: existing?.deliveredAt ?? (input.shippingStatus === 'delivered' ? now : null),
      };

      await db
        .insert(orderShipments)
        .values({ stripeSessionId, ...shipment })
        .onConflictDoUpdate({ target: orderShipments.stripeSessionId, set: shipment });
    }),
};
