import { computed, ref, shallowRef } from 'vue';
import { useStorage } from '@vueuse/core';
import en, { type Messages } from '@/locales/en';

/** Each language in its own name, so it can be found by the people who need it. */
export const LANGUAGES = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  it: 'Italiano',
  pt: 'Português (Brasil)',
  ar: 'العربية',
  ja: '日本語',
  ko: '한국어',
  zh: '简体中文',
} as const;

export type Language = keyof typeof LANGUAGES;

const isLanguage = (value: string): value is Language => Object.hasOwn(LANGUAGES, value);

// English is always there to fall back on. The others load when chosen.
const loaders: Record<Exclude<Language, 'en'>, () => Promise<{ default: Messages }>> = {
  es: () => import('@/locales/es'),
  fr: () => import('@/locales/fr'),
  de: () => import('@/locales/de'),
  it: () => import('@/locales/it'),
  pt: () => import('@/locales/pt'),
  ar: () => import('@/locales/ar'),
  ja: () => import('@/locales/ja'),
  ko: () => import('@/locales/ko'),
  zh: () => import('@/locales/zh'),
};

// Empty until the user chooses, so the browser's language is followed until then
const saved = useStorage('exchequer-language', '');
const messages = shallowRef<Messages>(en);
export const language = ref<Language>('en');

const getPreferred = (): Language =>
  [saved.value, ...navigator.languages.map((tag) => tag.split('-')[0]!)].find(isLanguage) ?? 'en';

/** For dates and numbers. Keeps the browser's region, such as en-GB, when the language matches. */
export const locale = computed(() => {
  const regional = navigator.languages.find((tag) => tag.split('-')[0] === language.value);
  // Arabic can use other digits, which wouldn't match the ones in the inputs
  if (language.value === 'ar') return `${regional ?? 'ar'}-u-nu-latn`;
  return regional ?? { pt: 'pt-BR', zh: 'zh-CN' }[language.value as string] ?? language.value;
});

let latest: Language;

const load = async (next: Language) => {
  latest = next;
  const loaded = next === 'en' ? en : (await loaders[next]()).default;
  if (next !== latest) return; // another one was chosen while this loaded

  messages.value = loaded;
  language.value = next;
  document.documentElement.lang = next === 'zh' ? 'zh-Hans' : next;
  document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
};

/** Run once before the app starts, so it doesn't open in English first. */
export const loadPreferredLanguage = () =>
  load(getPreferred()).catch((error) => console.error('Error loading language:', error));

export const setLanguage = async (next: Language) => {
  await load(next);
  saved.value = next;
};

export type MessageKey = keyof Messages;

export const t = (key: MessageKey, values: Record<string, string> = {}) =>
  messages.value[key].replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
