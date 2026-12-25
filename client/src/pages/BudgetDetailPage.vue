<template>
  <div class="container flex-col-1">
    <template v-if="budget">
      <h1>{{ budget.title }}</h1>
      <div class="flex-col-03">
        <p v-if="budget.amount != null">Amount: {{ formatAmount(budget.amount, budget.localCurrency) }}</p>
        <p v-if="budget.description">{{ budget.description }}</p>
        <p>{{ formatDate(budget.createdAt) }}</p>
        <p v-if="budget.localCurrency">Currency: {{ budget.localCurrency }}</p>
      </div>
    </template>
    <template v-else>
      <h1>Budget</h1>
      <p :role="errorMessage ? 'alert' : undefined">{{ errorMessage || 'Loading...' }}</p>
    </template>
    <p><router-link to="/dashboard" class="text-link">Back to your budgets</router-link></p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { fetchBudget, getErrorMessage } from '@/lib/api';
import { formatAmount, formatDate } from '@/lib/format';
import type { Budget } from '@/types';

const props = defineProps<{ id: string }>();
const budget = ref<Budget | null>(null);
const errorMessage = ref('');

onMounted(async () => {
  try {
    budget.value = await fetchBudget(props.id);
  } catch (error) {
    errorMessage.value = getErrorMessage(error) ?? 'Could not load the budget. Please refresh the page.';
  }
});
</script>
