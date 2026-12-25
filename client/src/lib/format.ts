import { language, locale } from '@/lib/i18n';

export const formatDate = (timestamp: string) =>
  new Date(timestamp).toLocaleDateString(locale.value, { day: 'numeric', month: 'short', year: 'numeric' });

export const formatPercent = (part: number) =>
  part.toLocaleString(locale.value, { style: 'percent', maximumFractionDigits: 0 });

// In right-to-left text, "US$" would come out as "$US". These invisible marks keep it in order.
const isolate = (text: string) => `\u2066${text.replace(/[\u200e\u200f]/g, '')}\u2069`;

// The currency can be free text on older budgets, so it may not be a code that Intl knows
export const formatAmount = (amount: number, currency = '', options: Intl.NumberFormatOptions = {}) => {
  try {
    const text = new Intl.NumberFormat(locale.value, { style: 'currency', currency, ...options }).format(amount);
    return language.value === 'ar' ? isolate(text) : text;
  } catch {
    return `${amount.toLocaleString(locale.value)} ${currency}`.trim();
  }
};

/** Without the decimals when they are all zeros, for amounts that stand alone. */
export const formatShort = (amount: number, currency?: string) =>
  formatAmount(amount, currency, { trailingZeroDisplay: 'stripIfInteger' });

/** For converted totals, where cents would look more exact than they are. */
export const formatRounded = (amount: number, currency?: string) =>
  Math.abs(amount) < 10 ? formatShort(amount, currency) : formatAmount(amount, currency, { maximumFractionDigits: 0 });

/** Starts from the currency worth more, because "$1 = ₫26,300" is easier to use than "₫1 = $0.000038". */
export const formatRate = (rate: number, local: string, home: string) => {
  const [from, to, value] = rate < 1 ? [home, local, 1 / rate] : [local, home, rate];
  return `${formatShort(1, from)} = ${formatAmount(value, to, { maximumFractionDigits: value < 10 ? 4 : 2 })}`;
};
