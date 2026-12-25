import { describe, expect, it } from 'vitest';
import { formatAmount } from '@/lib/format';

describe('formatAmount', () => {
  it('uses currency codes', () => {
    expect(formatAmount(1200, 'EUR')).toContain('€');
  });

  it('accepts any other text, or none', () => {
    expect(formatAmount(50, 'pesos')).toBe('50 pesos');
    expect(formatAmount(50)).toBe('50');
  });
});
