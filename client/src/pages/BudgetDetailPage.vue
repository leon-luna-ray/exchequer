<template>
  <article v-if="budget" class="trip">
    <section class="block main overview">
      <router-link to="/dashboard" class="back text-link">{{ t('allTrips') }}</router-link>
      <h1>{{ budget.title }}</h1>
      <p v-if="budget.description">{{ budget.description }}</p>
      <template v-if="left != null">
        <p class="about">{{ left < 0 ? t('overBudget') : t('leftToSpend') }}</p>
        <p class="amount left" :style="{ '--length': leftText.length }">{{ leftText }}</p>
        <p v-if="leftAtHome" class="about">{{ t('about', { amount: leftAtHome }) }}</p>
      </template>
    </section>

    <div v-if="left != null" class="bar" role="img" :aria-label="t('percentSpent', { percent: formatPercent(share) })">
      <div :style="{ '--spent': `${Math.min(share, 1) * 100}%` }"></div>
    </div>

    <section class="block second today">
      <h2 class="sr-only">{{ t('today') }}</h2>
      <p aria-hidden="true">{{ t('today') }}</p>
      <p class="amount">{{ formatShort(spentToday, budget.localCurrency) }}</p>
    </section>
    <section class="block third spent">
      <h2 class="sr-only">{{ t('spentSoFar') }}</h2>
      <p aria-hidden="true">{{ t('spentSoFar') }}</p>
      <p class="amount">{{ formatShort(spent, budget.localCurrency) }}</p>
      <p v-if="budget.amount != null">
        {{ t('spentOf', { spent: formatPercent(share), total: formatShort(budget.amount, budget.localCurrency) }) }}
      </p>
    </section>

    <section class="block deep rate">
      <ExchangeRate v-if="hasCurrencies(budget)" :budget="budget" />
      <p v-else>{{ t('chooseCurrencies') }}</p>
    </section>
    <router-link v-if="hasCurrencies(budget)" :to="`/budget/${id}/add`" class="btn wide add">{{ t('addExpense') }}</router-link>

    <div class="rest container stack">
      <section>
        <h2 ref="heading" tabindex="-1">{{ t('expenses') }}</h2>
        <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
        <p v-if="!days.length" class="muted">{{ t('noExpenses') }}</p>
        <template v-for="day in days" :key="day.name">
          <h3>{{ day.name }}</h3>
          <ul>
            <li v-for="expense in day.expenses" :key="expense._id" class="expense">
              <span>{{ expense.description }}</span>
              <span class="digits">
                <strong>{{ formatAmount(expense.amount, budget.localCurrency) }}</strong>
                <small v-if="expense.rate" class="muted">{{ formatAmount(expense.amount * expense.rate, budget.homeCurrency) }}</small>
              </span>
              <button type="button" class="link-btn" :aria-label="t('deleteName', { name: expense.description })" @click="removeExpense(expense)">
                {{ t('delete') }}
              </button>
            </li>
          </ul>
        </template>
      </section>

      <details class="settings" :open="!hasCurrencies(budget)">
        <summary>{{ t('tripSettings') }}</summary>
        <div class="stack">
          <FormCurrencies :budget="budget" />
          <button type="button" class="btn deep" @click="removeTrip">{{ t('deleteTrip') }}</button>
        </div>
      </details>
    </div>
  </article>
  <div v-else class="container stack">
    <h1>{{ t('trip') }}</h1>
    <p :role="loadError ? 'alert' : undefined">{{ loadError || t('loading') }}</p>
    <p><router-link to="/dashboard" class="text-link">{{ t('allTrips') }}</router-link></p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';
import { getLeft, getSpent, hasCurrencies } from '@/lib/budget';
import { formatAmount, formatDate, formatPercent, formatRounded, formatShort } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useBudget } from '@/lib/useBudget';
import type { Expense } from '@/types';
import ExchangeRate from '@/components/ExchangeRate.vue';
import FormCurrencies from '@/components/FormCurrencies.vue';

const props = defineProps<{ id: string }>();
const router = useRouter();
const { store, budget, loadError } = useBudget(props.id);
const heading = useTemplateRef('heading');
const errorMessage = ref('');

const spent = computed(() => (budget.value ? getSpent(budget.value) : 0));
const left = computed(() => (budget.value ? getLeft(budget.value) : undefined));
// Over budget is said in words, so the amount has no minus sign
const leftText = computed(() => formatShort(Math.abs(left.value ?? 0), budget.value?.localCurrency));
const leftAtHome = computed(() => {
  if (!budget.value || !hasCurrencies(budget.value) || !budget.value.rate) return '';
  return formatRounded(Math.abs(left.value ?? 0) * budget.value.rate, budget.value.homeCurrency);
});
const share = computed(() => {
  const amount = budget.value?.amount;
  return amount ? spent.value / amount : Number(spent.value > 0);
});

const isDay = (timestamp: string, daysAgo: number) => {
  const day = new Date();
  day.setDate(day.getDate() - daysAgo);
  return new Date(timestamp).toDateString() === day.toDateString();
};

const spentToday = computed(() =>
  (budget.value?.transactions ?? [])
    .filter(({ createdAt }) => isDay(createdAt, 0))
    .reduce((total, { amount }) => total + amount, 0)
);

const getDayName = ({ createdAt }: Expense) => {
  if (isDay(createdAt, 0)) return t('today');
  if (isDay(createdAt, 1)) return t('yesterday');
  return formatDate(createdAt);
};

// Newest first, in groups of a day
const days = computed(() => {
  const newestFirst = [...(budget.value?.transactions ?? [])].reverse();
  return [...Map.groupBy(newestFirst, getDayName)].map(([name, expenses]) => ({ name, expenses }));
});

const removeExpense = async ({ _id, description }: Expense) => {
  if (!confirm(t('confirmDelete', { name: description }))) return;
  errorMessage.value = '';
  try {
    await store.removeExpense(props.id, _id);
    heading.value?.focus();
  } catch {
    errorMessage.value = t('deleteFailed');
  }
};

const removeTrip = async () => {
  if (!confirm(t('confirmDelete', { name: budget.value!.title }))) return;
  errorMessage.value = '';
  try {
    await store.remove(props.id);
    router.push('/dashboard');
  } catch {
    errorMessage.value = t('deleteFailed');
    heading.value?.focus();
  }
};
</script>

<style scoped>
@import '@/assets/styles/pages/BudgetDetailPage.css';
</style>
