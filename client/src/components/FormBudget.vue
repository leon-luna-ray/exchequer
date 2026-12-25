<template>
  <FormPanel :title="t('newTrip')" class="form-budget" @submit="submit">
    <div class="field">
      <label for="title">{{ t('tripName') }}</label>
      <input id="title" v-model="form.title" type="text" maxlength="100" required>
    </div>
    <div class="field">
      <label for="description">{{ t('description') }}</label>
      <input id="description" v-model="form.description" type="text" maxlength="500">
    </div>
    <CurrencySelect id="localCurrency" v-model="form.localCurrency" :label="t('localCurrency')" />
    <CurrencySelect id="homeCurrency" v-model="form.homeCurrency" :label="t('homeCurrency')" />
    <div class="field">
      <label for="amount">{{ t('budgetAmount') }}</label>
      <input id="amount" v-model="form.amount" type="text" inputmode="decimal" autocomplete="off" required>
    </div>

    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    <button type="submit" :disabled="isSaving">{{ t('createTrip') }}</button>
    <router-link to="/dashboard" class="text-link">{{ t('cancel') }}</router-link>
  </FormPanel>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { getErrorMessage } from '@/lib/api';
import { isCurrency, parseAmount } from '@/lib/convert';
import { t } from '@/lib/i18n';
import { useBudgetStore } from '@/stores/budget';
import CurrencySelect from '@/components/CurrencySelect.vue';
import FormPanel from '@/components/FormPanel.vue';

const router = useRouter();
const store = useBudgetStore();

const form = ref({ title: '', description: '', amount: '', localCurrency: '', homeCurrency: '' });
const errorMessage = ref('');
const isSaving = ref(false);

// The home currency rarely changes, so start with the one from the last trip
onMounted(async () => {
  try {
    if (!store.budgets) await store.load();
  } catch {
    return; // only a shortcut, so the form works without it
  }
  form.value.homeCurrency ||= store.budgets?.find(({ homeCurrency }) => isCurrency(homeCurrency))?.homeCurrency ?? '';
});

const submit = async () => {
  const amount = parseAmount(form.value.amount);
  if (!amount) {
    errorMessage.value = t('enterAmount');
    return;
  }
  errorMessage.value = '';
  isSaving.value = true;
  try {
    const { _id } = await store.add({ ...form.value, amount });
    router.push(`/budget/${_id}`);
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'saveFailed');
  } finally {
    isSaving.value = false;
  }
};
</script>
