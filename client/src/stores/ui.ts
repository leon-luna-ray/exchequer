import { watchEffect } from 'vue';
import { defineStore } from 'pinia';
import { useColorMode, useStorage } from '@vueuse/core';
import type { MessageKey } from '@/lib/i18n';

// The colors of each one are in assets/styles/themes.css
export const THEMES = {
  classic: 'themeClassic',
  harbor: 'themeHarbor',
  tiles: 'themeTiles',
  market: 'themeMarket',
  clay: 'themeClay',
  petrol: 'themePetrol',
} as const satisfies Record<string, MessageKey>;

export type Theme = keyof typeof THEMES;

export const useUiStore = defineStore('ui', () => {
  // 'light', 'dark', or 'auto' to follow the device
  const { store: appearance } = useColorMode();

  const theme = useStorage<Theme>('exchequer-theme', 'classic');
  watchEffect(() => {
    if (!Object.hasOwn(THEMES, theme.value)) theme.value = 'classic';
    document.documentElement.dataset.theme = theme.value;
  });

  return { appearance, theme };
});
