import { describe, it, expect } from 'vitest';
import { formatMoney } from '../utils/formatters';

describe('Currency formatting utilities', () => {
  it('formats GBP, EUR, and DKK properly and falls back to Request Pricing for null', () => {
    expect(formatMoney(108000, 'GBP')).toBe('£108,000');
    expect(formatMoney(127400, 'EUR')).toBe('€127,400');
    expect(formatMoney(950400, 'DKK')).toBe('DKK 950,400');
    expect(formatMoney(null, 'GBP')).toBe('Request Pricing');
  });
});
