import axios from 'axios';
import { t, type MessageKey } from '@/lib/i18n';
import type { Budget, BudgetChanges, Credentials, NewBudget, NewExpense, Registration, User } from '@/types';

const baseURL = '/api/v1';

// Client for endpoints that require a logged-in user
const authApi = axios.create({ baseURL });

// Logins last an hour, so send the user back to login when theirs has expired
authApi.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) window.location.assign('/login?expired');
  return Promise.reject(error);
});

// The server answers in English. These are the reasons worth telling the user.
const REASONS: Record<string, MessageKey> = {
  'Authentication failed': 'wrongLogin',
  'Passwords do not match': 'passwordsDiffer',
  'Too many attempts, please try again later': 'tooManyAttempts',
  'Please enter an amount': 'enterAmount',
  'Please choose both currencies': 'chooseCurrencies',
};

/** The reason in the user's language when it is known, or the given message. */
export const getErrorMessage = (error: unknown, fallback: MessageKey): string => {
  const reason = axios.isAxiosError<{ error?: string }>(error) ? error.response?.data?.error : undefined;
  return t((reason && REASONS[reason]) || fallback);
};

// Auth
// Uses plain axios: a 401 here only means nobody is logged in, so don't redirect
export const fetchCurrentUser = async (): Promise<User | null> => {
  try {
    return (await axios.get<{ user: User }>(`${baseURL}/auth/me`)).data.user;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }
};
export const logInUser = async (data: Credentials) =>
  (await axios.post<{ user: User }>(`${baseURL}/auth/login`, data)).data.user;
export const logOutUser = () => axios.post(`${baseURL}/auth/logout`);
export const registerUser = (data: Registration) => axios.post(`${baseURL}/auth/register`, data);

// Budgets
export const fetchBudgets = async () => (await authApi.get<Budget[]>('/budget')).data;
export const fetchBudget = async (id: string) => (await authApi.get<Budget>(`/budget/${id}`)).data;
export const createBudget = async (data: NewBudget) => (await authApi.post<Budget>('/budget', data)).data;
export const deleteBudget = (id: string) => authApi.delete(`/budget/${id}`);
export const updateBudget = async (id: string, changes: BudgetChanges) =>
  (await authApi.patch<Budget>(`/budget/${id}`, changes)).data;

// Expenses
export const createExpense = async (id: string, data: NewExpense) =>
  (await authApi.post<Budget>(`/budget/${id}/transactions`, data)).data;
export const deleteExpense = async (id: string, expenseId: string) =>
  (await authApi.delete<Budget>(`/budget/${id}/transactions/${expenseId}`)).data;
