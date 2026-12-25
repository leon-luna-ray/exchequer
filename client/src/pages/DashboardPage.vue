<template>
  <div class="container intro">
    <h1>{{ t('leftToSpend') }}</h1>
    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    <p v-else-if="!store.budgets">{{ t('loading') }}</p>
    <p v-else-if="!store.budgets.length">{{ t('noTrips') }}</p>
  </div>
  <ul v-if="store.budgets?.length" class="trips">
    <li v-for="(trip, index) in store.budgets" :key="trip._id">
      <router-link :to="`/budget/${trip._id}`" class="block trip" :class="COLORS[index % COLORS.length]">
        <div>
          <h2>{{ trip.title }}</h2>
          <p v-if="trip.description">{{ trip.description }}</p>
        </div>
        <div v-if="trip.amount != null" class="money">
          <span class="amount">{{ formatShort(getLeft(trip)!, trip.localCurrency) }}</span>
          <span v-if="hasCurrencies(trip) && trip.rate">
            {{ t('about', { amount: formatRounded(getLeft(trip)! * trip.rate, trip.homeCurrency) }) }}
          </span>
        </div>
      </router-link>
    </li>
  </ul>
  <router-link to="/budget/new" class="btn deep wide">{{ t('newTrip') }}</router-link>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { getLeft, hasCurrencies } from '@/lib/budget';
import { formatRounded, formatShort } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useBudgetStore } from '@/stores/budget';

const COLORS = ['main', 'second', 'third'];

const store = useBudgetStore();
const errorMessage = ref('');

onMounted(async () => {
  try {
    await store.load();
  } catch {
    errorMessage.value = t('loadTripsFailed');
  }
});
</script>

<style scoped>
@import '@/assets/styles/pages/DashboardPage.css';
</style>
