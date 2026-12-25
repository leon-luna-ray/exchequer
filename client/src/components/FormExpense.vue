<template>
  <form novalidate @submit.prevent="submit">
    <CurrencyAmounts v-model="amount" :local="budget.localCurrency" :home="budget.homeCurrency" :rate="budget.rate" />
    <div class="details stack">
      <ExchangeRate :budget="budget" />
      <div class="field">
        <label for="description">{{ t('whatFor') }}</label>
        <input id="description" v-model="description" type="text" maxlength="100" required>
      </div>
      <p v-if="leftAfter != null" class="after">
        <span>{{ t('leftAfter') }}</span>
        <strong class="digits">{{ formatAmount(leftAfter, budget.localCurrency) }}</strong>
      </p>
      <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    </div>
    <button type="submit" class="btn wide" :disabled="isSaving">{{ t('saveExpense') }}</button>
  </form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { getErrorMessage } from '@/lib/api';
import { getLeft } from '@/lib/budget';
import { formatAmount } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useBudgetStore } from '@/stores/budget';
import type { Budget } from '@/types';
import CurrencyAmounts from '@/components/CurrencyAmounts.vue';
import ExchangeRate from '@/components/ExchangeRate.vue';

const props = defineProps<{ budget: Budget & { localCurrency: string; homeCurrency: string } }>();
const emit = defineEmits<{ saved: [] }>();
const store = useBudgetStore();

const amount = ref<number | null>(null); // in the local currency
const description = ref('');
const errorMessage = ref('');
const isSaving = ref(false);

const leftAfter = computed(() => {
  const left = getLeft(props.budget);
  return left == null ? undefined : left - (amount.value ?? 0);
});

const submit = async () => {
  if (!amount.value) {
    errorMessage.value = t('enterAmount');
    return;
  }
  if (!description.value.trim()) {
    errorMessage.value = t('whatFor');
    return;
  }
  errorMessage.value = '';
  isSaving.value = true;
  try {
    await store.addExpense(props.budget._id, { description: description.value, amount: amount.value });
    emit('saved');
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'saveFailed');
  } finally {
    isSaving.value = false;
  }
};
</script>

<style scoped>
@import '@/assets/styles/components/FormExpense.css';
</style>
