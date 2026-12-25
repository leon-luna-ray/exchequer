import { computed, onMounted, ref } from 'vue';
import { t } from '@/lib/i18n';
import { useBudgetStore } from '@/stores/budget';

/** Loads the budget in the address, for the pages about a single one. */
export const useBudget = (id: string) => {
  const store = useBudgetStore();
  const loadError = ref('');
  // Never shows the budget that was open before
  const budget = computed(() => (store.current?._id === id ? store.current : null));

  onMounted(async () => {
    try {
      await store.open(id);
    } catch {
      loadError.value = t('loadTripFailed');
    }
  });

  return { store, budget, loadError };
};
