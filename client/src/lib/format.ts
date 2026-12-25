export const formatDate = (timestamp: string) =>
  new Date(timestamp).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

// The currency is free text, so it may not be a code that Intl knows
export const formatAmount = (amount: number, currency = '') => {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
  } catch {
    return `${amount.toLocaleString()} ${currency}`.trim();
  }
};
