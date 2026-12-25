import { ref } from 'vue';
import { defineStore } from 'pinia';
import * as api from '@/lib/api';
import type { Budget, BudgetChanges, NewBudget, NewExpense } from '@/types';

export const useBudgetStore = defineStore('budget', () => {
  const budgets = ref<Budget[] | null>(null); // newest first, null until loaded
  const current = ref<Budget | null>(null); // the open budget, with its expenses

  const load = async () => {
    budgets.value = await api.fetchBudgets();
  };

  const open = async (id: string) => {
    if (current.value?._id !== id) current.value = null;
    current.value = await api.fetchBudget(id);
  };

  const add = async (data: NewBudget) => {
    const budget = await api.createBudget(data);
    budgets.value = [budget, ...(budgets.value ?? [])];
    return budget;
  };

  const update = async (id: string, changes: BudgetChanges) => {
    current.value = await api.updateBudget(id, changes);
  };

  const remove = async (id: string) => {
    await api.deleteBudget(id);
    budgets.value = budgets.value?.filter(({ _id }) => _id !== id) ?? null;
  };

  const addExpense = async (id: string, data: NewExpense) => {
    current.value = await api.createExpense(id, data);
  };

  const removeExpense = async (id: string, expenseId: string) => {
    current.value = await api.deleteExpense(id, expenseId);
  };

  const clear = () => {
    budgets.value = null;
    current.value = null;
  };

  return { budgets, current, load, open, add, update, remove, addExpense, removeExpense, clear };
});
