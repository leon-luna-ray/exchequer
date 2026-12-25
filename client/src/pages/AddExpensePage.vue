<template>
  <div class="add-expense">
    <div class="container intro">
      <router-link :to="`/budget/${id}`" class="text-link">{{ t('cancel') }}</router-link>
      <h1>{{ t('addExpense') }}</h1>
      <p v-if="!budget" :role="loadError ? 'alert' : undefined">{{ loadError || t('loading') }}</p>
      <p v-else-if="!hasCurrencies(budget)">{{ t('chooseCurrencies') }}</p>
    </div>
    <FormExpense v-if="budget && hasCurrencies(budget)" :budget="budget" @saved="router.push(`/budget/${id}`)" />
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { hasCurrencies } from '@/lib/budget';
import { t } from '@/lib/i18n';
import { useBudget } from '@/lib/useBudget';
import FormExpense from '@/components/FormExpense.vue';

const props = defineProps<{ id: string }>();
const router = useRouter();
const { budget, loadError } = useBudget(props.id);
</script>

<style scoped>
.add-expense {
  width: 100%;
  max-width: 36rem;
  margin-inline: auto;
}
.intro {
  padding-block-end: var(--space-4);
}
.text-link {
  display: inline-flex;
  align-items: center;
  min-height: var(--tap);
  font-size: var(--text-sm);
  font-weight: 600;
}
</style>
