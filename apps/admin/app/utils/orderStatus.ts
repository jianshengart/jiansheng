import type { ShippingStatus } from '@jiansheng/shared/constants';
import type { BadgeProps } from '@nuxt/ui';

type StatusDisplay = { label: string; color: BadgeProps['color'] };

const paymentStatusDisplay: Record<string, StatusDisplay> = {
  paid: { label: '已支付', color: 'success' },
  unpaid: { label: '未支付', color: 'warning' },
  no_payment_required: { label: '无需支付', color: 'info' },
};

/** Stripe may add new payment statuses, so unknown ones are shown as they are. */
export function getPaymentStatusDisplay(status: string): StatusDisplay {
  return paymentStatusDisplay[status] ?? { label: status, color: 'neutral' };
}

export const shippingStatusDisplay: Record<ShippingStatus, StatusDisplay> = {
  pending: { label: '待处理', color: 'neutral' },
  processing: { label: '处理中', color: 'warning' },
  shipped: { label: '已发货', color: 'info' },
  delivered: { label: '已送达', color: 'success' },
  cancelled: { label: '已取消', color: 'error' },
};
