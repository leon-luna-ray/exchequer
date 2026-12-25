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
}

/** A saved budget, as the API returns it. */
export interface Budget {
  _id: string;
  createdAt: string;
  title: string;
  description?: string;
  /** Missing on budgets made before it was saved */
  amount?: number;
  localCurrency?: string;
}
