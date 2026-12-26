import { createPinia, setActivePinia } from 'pinia';
import { expect, it } from 'vitest';
import { nextTick } from 'vue';
import { useUiStore } from '@/stores/ui';

it('matches the tab icon to the appearance', async () => {
  document.head.innerHTML = '<link rel="icon" type="image/svg+xml" href="/favicon.svg">';
  const icon = document.querySelector('link')!;
  setActivePinia(createPinia());
  const ui = useUiStore();

  ui.appearance = 'dark';
  await nextTick();
  expect(icon.getAttribute('href')).toBe('/favicon-dark.svg');

  ui.appearance = 'light';
  await nextTick();
  expect(icon.getAttribute('href')).toBe('/favicon.svg');
});
