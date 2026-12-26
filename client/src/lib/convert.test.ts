import { describe, expect, it } from 'vitest';
import { convert, getCurrencyName, listCurrencies, parseAmount, toInput } from '@/lib/convert';

describe('parseAmount', () => {
  it.each([
    ['31', 31],
    ['31.5', 31.5],
    ['31,50', 31.5],
    ['12,000', 12000],
    ['1,234.50', 1234.5],
    ['1.234,50', 1234.5],
    ["1'234.50", 1234.5],
    ['1 234', 1234],
    ['.5', 0.5],
  ])('reads %s', (text, amount) => expect(parseAmount(text)).toBe(amount));

  it.each(['', '-5', 'abc', '1.2.3', '.'])('does not read "%s"', (text) => expect(parseAmount(text)).toBeNull());
});

describe('convert', () => {
  it('rounds to the decimals of the currency', () => {
    expect(convert(31, 1.09, 'USD')).toBe(33.79);
    expect(convert(10, 160.4567, 'JPY')).toBe(1605);
  });

  it('fills inputs the same way', () => {
    expect(toInput(31, 'EUR')).toBe('31.00');
    expect(toInput(1605, 'JPY')).toBe('1605');
  });
});

describe('currencies', () => {
  it('are named with their ISO code', () => {
    expect(getCurrencyName('EUR')).toBe('Euro (EUR, €)');
    expect(getCurrencyName('CAD')).toBe('Canadian Dollar (CAD, CA$)');
    expect(getCurrencyName('THB')).toBe('Thai Baht (THB, ฿)');
    expect(getCurrencyName('CHF')).toBe('Swiss Franc (CHF)');
  });

  it('are only the ones in use', () => {
    const codes = listCurrencies().map(({ code }) => code);
    expect(codes).toContain('JPY');
    expect(codes).not.toContain('HRK');
  });
});
