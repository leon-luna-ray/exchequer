import { describe, expect, it } from 'vitest';
import { formatAmount, formatRate, formatRounded, formatShort } from '@/lib/format';

describe('formatAmount', () => {
  it('uses currency codes', () => {
    expect(formatAmount(1200, 'EUR')).toContain('€');
  });

  it('accepts any other text, or none', () => {
    expect(formatAmount(50, 'pesos')).toBe('50 pesos');
    expect(formatAmount(50)).toBe('50');
  });
});

it('leaves out decimals that say nothing', () => {
  expect(formatShort(1000, 'EUR')).toBe('€1,000');
  expect(formatShort(4.2, 'EUR')).toBe('€4.20');
  expect(formatRounded(449.63, 'USD')).toBe('$450');
  expect(formatRounded(4.2, 'USD')).toBe('$4.20');
});

it('starts a rate from the currency worth more', () => {
  expect(formatRate(1.070352, 'EUR', 'USD')).toBe('€1 = $1.0704');
  expect(formatRate(1.2, 'EUR', 'USD')).toBe('€1 = $1.20');
  expect(formatRate(0.00625, 'JPY', 'USD')).toBe('$1 = ¥160');
});
