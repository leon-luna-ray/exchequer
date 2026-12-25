export interface User {
  id: string;
  email: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  confirmPassword: string;
}

export interface NewBudget {
  title: string;
  description: string;
  amount: number;
  localCurrency: string;
  homeCurrency: string;
}

export interface BudgetChanges {
  localCurrency?: string;
  homeCurrency?: string;
  /** Null goes back to the rate of the day */
  rate?: number | null;
}

export interface NewExpense {
  description: string;
  /** In the budget's local currency */
  amount: number;
}

export interface Expense extends NewExpense {
  _id: string;
  createdAt: string;
  /** The budget's rate when the expense was added */
  rate?: number;
}

/** A saved budget, as the API returns it. */
export interface Budget {
  _id: string;
  createdAt: string;
  title: string;
  description?: string;
  /** Missing on budgets made before it was saved */
  amount?: number;
  /** Any text on older budgets */
  localCurrency?: string;
  homeCurrency?: string;
  /** How much 1 unit of the local currency is worth in the home currency */
  rate?: number;
  rateSource?: 'auto' | 'manual';
  rateUpdatedAt?: string;
  /** Only in the list */
  spent?: number;
  /** Only on a single budget */
  transactions?: Expense[];
}
