import { ref } from 'vue';
import { defineStore } from 'pinia';
import * as api from '@/lib/api';
import type { Budget, NewBudget } from '@/types';

export const useBudgetStore = defineStore('budget', () => {
  const budgets = ref<Budget[] | null>(null); // newest first, null until loaded

  const load = async () => {
    budgets.value = await api.fetchBudgets();
  };

  const add = async (data: NewBudget) => {
    const budget = await api.createBudget(data);
    budgets.value = [budget, ...(budgets.value ?? [])];
  };

  const remove = async (id: string) => {
    await api.deleteBudget(id);
    budgets.value = budgets.value?.filter(({ _id }) => _id !== id) ?? null;
  };

  const clear = () => {
    budgets.value = null;
  };

  return { budgets, load, add, remove, clear };
});
