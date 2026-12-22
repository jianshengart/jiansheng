/** Formats an amount given in the currency's smallest unit, e.g. cents. */
export function formatAmount(amount: number | null, currency: string | null) {
  if (amount === null || !currency) return '–';

  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount / 100);
}

export function formatDateTime(date: Date | null, options?: Intl.DateTimeFormatOptions) {
  if (!date) return '–';

  return date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  });
}

/** Label for an item that has a Chinese title and an optional English one. */
export function formatBilingualTitle(item: { title: string; titleEnglish: string | null }) {
  return item.titleEnglish ? `${item.title} / ${item.titleEnglish}` : item.title;
}
