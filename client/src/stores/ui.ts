import { defineStore } from 'pinia';
import { useDark, useToggle } from '@vueuse/core';

export const useUiStore = defineStore('ui', () => {
  const isDark = useDark();
  const toggleDark = useToggle(isDark);

  return { isDark, toggleDark };
});
