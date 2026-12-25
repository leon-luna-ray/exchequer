<template>
  <form class="form-budget" @submit.prevent="submit">
    <label for="title">Title</label>
    <input id="title" v-model="form.title" type="text" maxlength="100" required>

    <label for="description">Description (optional)</label>
    <input id="description" v-model="form.description" type="text" maxlength="500">

    <label for="amount">Amount</label>
    <input id="amount" v-model="form.amount" type="number" min="0" step="any" required>

    <label for="localCurrency">Local currency, such as EUR (optional)</label>
    <input id="localCurrency" v-model="form.localCurrency" type="text" maxlength="20">

    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    <button type="submit" :disabled="isSaving">Submit</button>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { getErrorMessage } from '@/lib/api';
import { useBudgetStore } from '@/stores/budget';

const emit = defineEmits<{ added: [title: string] }>();
const budgets = useBudgetStore();

const emptyForm = () => ({ title: '', description: '', amount: '' as number | '', localCurrency: '' });
const form = ref(emptyForm());
const errorMessage = ref('');
const isSaving = ref(false);

const submit = async () => {
  errorMessage.value = '';
  isSaving.value = true;
  try {
    await budgets.add({ ...form.value, amount: Number(form.value.amount) });
    emit('added', form.value.title);
    form.value = emptyForm();
  } catch (error) {
    errorMessage.value = getErrorMessage(error) ?? 'Could not save the budget. Please try again.';
  } finally {
    isSaving.value = false;
  }
};
</script>

<style scoped>
@import '@/assets/styles/components/FormBudget.css';
</style>
