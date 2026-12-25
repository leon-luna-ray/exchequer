import { isCurrency } from '@/lib/convert';
import type { Budget } from '@/types';

export const getSpent = ({ spent, transactions }: Budget) =>
  spent ?? transactions?.reduce((total, { amount }) => total + (amount ?? 0), 0) ?? 0;

/** Undefined for budgets made before the amount was saved. */
export const getLeft = (budget: Budget) =>
  budget.amount == null ? undefined : budget.amount - getSpent(budget);

export const hasCurrencies = (budget: Budget): budget is Budget & { localCurrency: string; homeCurrency: string } =>
  isCurrency(budget.localCurrency) && isCurrency(budget.homeCurrency);
