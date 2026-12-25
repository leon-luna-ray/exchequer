<template>
  <form v-if="isEditing" class="rate-form" novalidate @submit.prevent="save(parseAmount(text))">
    <div class="field">
      <label for="rate">{{ t('rateLabel', { unit: formatShort(1, pair.from), currency: getCurrencyName(pair.to) }) }}</label>
      <input id="rate" ref="input" v-model="text" type="text" inputmode="decimal" autocomplete="off">
    </div>
    <button type="submit" :disabled="isSaving">{{ t('save') }}</button>
    <button type="button" class="link-btn" @click="isEditing = false">{{ t('cancel') }}</button>
    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
  </form>
  <div v-else class="rate-line">
    <span class="digits">{{ summary }}</span>
    <button type="button" class="link-btn" @click="edit">{{ t('editRate') }}</button>
    <button v-if="budget.rateSource === 'manual'" type="button" class="link-btn" :disabled="isSaving" @click="save('today')">
      {{ t('useTodaysRate') }}
    </button>
    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import { getErrorMessage } from '@/lib/api';
import { getCurrencyName, parseAmount } from '@/lib/convert';
import { formatDate, formatRate, formatShort } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useBudgetStore } from '@/stores/budget';
import type { Budget } from '@/types';

const props = defineProps<{ budget: Budget & { localCurrency: string; homeCurrency: string } }>();
const store = useBudgetStore();
const input = useTemplateRef('input');

const isEditing = ref(false);
const isSaving = ref(false);
const errorMessage = ref('');
const text = ref('');

const summary = computed(() => {
  const { rate, rateSource, rateUpdatedAt, localCurrency, homeCurrency } = props.budget;
  if (!rate) return t('rateNone');
  const shown = formatRate(rate, localCurrency, homeCurrency);
  return rateSource === 'manual'
    ? t('rateManual', { rate: shown })
    : t('rateUpdated', { rate: shown, date: rateUpdatedAt ? formatDate(rateUpdatedAt) : '' });
});

// Edited the same way round as formatRate shows it
const pair = computed(() => {
  const { rate = 1, localCurrency, homeCurrency } = props.budget;
  return rate < 1
    ? { from: homeCurrency, to: localCurrency, isInverse: true }
    : { from: localCurrency, to: homeCurrency, isInverse: false };
});

const edit = async () => {
  const { rate } = props.budget;
  errorMessage.value = '';
  text.value = rate ? String(Number((pair.value.isInverse ? 1 / rate : rate).toPrecision(6))) : '';
  isEditing.value = true;
  await nextTick();
  input.value?.select();
};

const save = async (value: number | null | 'today') => {
  if (!value) {
    errorMessage.value = t('enterAmount');
    return;
  }
  errorMessage.value = '';
  isSaving.value = true;
  try {
    const rate = value === 'today' ? null : pair.value.isInverse ? 1 / value : value;
    await store.update(props.budget._id, { rate });
    isEditing.value = false;
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'saveFailed');
  } finally {
    isSaving.value = false;
  }
};
</script>

<style scoped>
@import '@/assets/styles/components/ExchangeRate.css';
</style>
