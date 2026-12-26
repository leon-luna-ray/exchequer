import { language, locale } from '@/lib/i18n';

// ISO 4217 codes, such as EUR
const CODES = Intl.supportedValuesOf('currency');

// Browsers still list these, but they are no longer in use
const RETIRED = ['ANG', 'BGN', 'CUC', 'HRK', 'SLL', 'XSU', 'ZWL'];

export const isCurrency = (value?: string): value is string => !!value && CODES.includes(value);

const getSymbol = (code: string) => {
  const read = (currencyDisplay: 'symbol' | 'narrowSymbol') =>
    new Intl.NumberFormat(locale.value, { style: 'currency', currency: code, currencyDisplay })
      .formatToParts(0)
      .find(({ type }) => type === 'currency')!
      .value.replace(/[\u200e\u200f]/g, '');

  // "CA$" is clearer than "$", but some currencies only have the narrow one, such as "฿"
  return [read('symbol'), read('narrowSymbol')].find((symbol) => symbol !== code);
};

/** The name in the current language with the ISO code and symbol, such as "Euro (EUR, €)". */
export const getCurrencyName = (code: string) => {
  const name = new Intl.DisplayNames(locale.value, { type: 'currency' }).of(code);
  const symbol = getSymbol(code);
  // The invisible marks keep "US$" in order in right-to-left text
  return `${name} (${code}${symbol ? `, ${language.value === 'ar' ? `\u2068${symbol}\u2069` : symbol}` : ''})`;
};

/** Every currency in use, sorted by name. */
export const listCurrencies = () =>
  CODES.filter((code) => !RETIRED.includes(code))
    .map((code) => ({ code, name: getCurrencyName(code) }))
    .sort((a, b) => a.name.localeCompare(b.name, locale.value));

/** 2 for euros, 0 for yen. */
const getDecimals = (currency: string) =>
  new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;

export const convert = (amount: number, rate: number, currency: string) =>
  Number((amount * rate).toFixed(getDecimals(currency)));

/** As plain text for an input: 31 euros is "31.00", 31 yen is "31". */
export const toInput = (amount: number, currency: string) => amount.toFixed(getDecimals(currency));

/** Reads what people type, with either a point or a comma for decimals. */
export const parseAmount = (text: string) => {
  let clean = text.replace(/[\s'’]/g, '');
  const point = clean.lastIndexOf('.');
  const comma = clean.lastIndexOf(',');

  if (point >= 0 && comma >= 0) {
    // The last one is for decimals, as in 1,234.50 and 1.234,50
    clean = clean.replaceAll(point > comma ? ',' : '.', '').replace(',', '.');
  } else if (/^\d{1,3}(,\d{3})+$/.test(clean)) {
    clean = clean.replaceAll(',', ''); // 12,000
  } else {
    clean = clean.replace(',', '.');
  }
  return /^(\d+\.?\d*|\.\d+)$/.test(clean) ? Number(clean) : null;
};
