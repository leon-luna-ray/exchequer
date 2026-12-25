<template>
  <form class="stack" @submit.prevent="submit">
    <p v-if="!isReady">{{ t('chooseCurrencies') }}</p>
    <CurrencySelect id="localCurrency" v-model="local" :label="t('localCurrency')" :disabled="isLocked" />
    <p v-if="isLocked" class="muted">{{ t('currencyLocked') }}</p>
    <CurrencySelect id="homeCurrency" v-model="home" :label="t('homeCurrency')" />
    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    <button type="submit" :disabled="isSaving || !hasChanged">{{ t('save') }}</button>
  </form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { getErrorMessage } from '@/lib/api';
import { hasCurrencies } from '@/lib/budget';
import { isCurrency } from '@/lib/convert';
import { t } from '@/lib/i18n';
import { useBudgetStore } from '@/stores/budget';
import type { Budget } from '@/types';
import CurrencySelect from '@/components/CurrencySelect.vue';

const props = defineProps<{ budget: Budget }>();
const store = useBudgetStore();

const known = (currency?: string) => (isCurrency(currency) ? currency : '');
const local = ref(known(props.budget.localCurrency));
const home = ref(known(props.budget.homeCurrency));
const errorMessage = ref('');
const isSaving = ref(false);

const isReady = computed(() => hasCurrencies(props.budget));
const isLocked = computed(() => isCurrency(props.budget.localCurrency) && !!props.budget.transactions?.length);
const hasChanged = computed(() => local.value !== props.budget.localCurrency || home.value !== props.budget.homeCurrency);

const submit = async () => {
  errorMessage.value = '';
  isSaving.value = true;
  try {
    await store.update(props.budget._id, { localCurrency: local.value, homeCurrency: home.value });
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'saveFailed');
  } finally {
    isSaving.value = false;
  }
};
</script>
