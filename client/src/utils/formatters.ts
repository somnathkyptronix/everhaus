import { CurrencyCode } from '../types';

export function formatMoney(amount: number | null | undefined, currency: CurrencyCode): string {
  if (amount === null || amount === undefined) {
    return 'Request Pricing';
  }
  const symbolMap: Record<CurrencyCode, string> = {
    GBP: '£',
    EUR: '€',
    DKK: 'DKK ',
  };
  return `${symbolMap[currency]}${Math.round(amount).toLocaleString('en-GB')}`;
}

export function formatDateShort(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
