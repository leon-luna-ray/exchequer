<template>
  <div class="field">
    <label :for="id">{{ label }}</label>
    <select :id="id" v-model="model" :disabled="disabled" required>
      <option value="" disabled>{{ t('chooseCurrency') }}</option>
      <option v-for="{ code, name } in currencies" :key="code" :value="code">{{ name }}</option>
    </select>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { listCurrencies } from '@/lib/convert';
import { t } from '@/lib/i18n';

defineProps<{ id: string; label: string; disabled?: boolean }>();
const model = defineModel<string>({ required: true });

const currencies = computed(listCurrencies);
</script>
