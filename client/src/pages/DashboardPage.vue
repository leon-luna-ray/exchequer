<template>
  <div class="container inner">
    <h1 class="sr-only">Dashboard</h1>
    <p role="status" class="sr-only">{{ status }}</p>
    <section class="user-budgets">
      <h2 ref="title" tabindex="-1">Budgets</h2>
      <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
      <ul v-if="store.budgets?.length" class="budget-list flex-col-2">
        <li v-for="item in store.budgets" :key="item._id">
          <router-link :to="`/budget/${item._id}`" class="scale-div">
            <IconBudget />
            <div class="flex-col-03">
              <h3 class="font-quicksand">{{ item.title }}</h3>
              <p v-if="item.amount != null">{{ formatAmount(item.amount, item.localCurrency) }}</p>
              <p v-if="item.description">{{ item.description }}</p>
            </div>
          </router-link>
          <button type="button" :aria-label="`Delete ${item.title}`" @click="remove(item)">Delete</button>
        </li>
      </ul>
      <p v-else-if="store.budgets" class="no-items">No budgets yet.</p>
      <p v-else-if="!errorMessage" class="no-items">Loading your budgets...</p>
    </section>
    <section>
      <h2>New Budget</h2>
      <FormBudget @added="(name) => status = `${name} added`" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue';
import { formatAmount } from '@/lib/format';
import { useBudgetStore } from '@/stores/budget';
import type { Budget } from '@/types';

import FormBudget from '@/components/FormBudget.vue';
import IconBudget from '@/components/icons/IconBudget.vue';

const store = useBudgetStore();
const title = useTemplateRef('title');
const errorMessage = ref('');
const status = ref('');

const remove = async (budget: Budget) => {
  if (!confirm(`Delete "${budget.title}"?`)) return;
  errorMessage.value = '';
  try {
    await store.remove(budget._id);
    status.value = `${budget.title} deleted`;
    title.value?.focus();
  } catch {
    errorMessage.value = 'Could not delete the budget. Please try again.';
  }
};

onMounted(async () => {
  try {
    await store.load();
  } catch {
    errorMessage.value = 'Could not load your budgets. Please refresh the page.';
  }
});
</script>

<style scoped>
@import '@/assets/styles/pages/DashboardPage.css';
</style>
