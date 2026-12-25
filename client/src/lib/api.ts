import axios from 'axios';
import type { Budget, Credentials, NewBudget, Registration, User } from '@/types';

const baseURL = '/api/v1';

// Client for endpoints that require a logged-in user
const authApi = axios.create({ baseURL });

// Logins last an hour, so send the user back to login when theirs has expired
authApi.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) window.location.assign('/login?expired');
  return Promise.reject(error);
});

// The server's own message, when there is one
export const getErrorMessage = (error: unknown): string | undefined =>
  axios.isAxiosError<{ error?: string }>(error) ? error.response?.data?.error : undefined;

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
