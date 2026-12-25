<template>
  <section class="hero">
    <div class="block main pitch">
      <h1>{{ t('heroTitle') }}</h1>
      <p>{{ t('heroText') }}</p>
      <div class="buttons">
        <router-link v-if="auth.user" to="/dashboard" class="btn">{{ t('goToTrips') }}</router-link>
        <template v-else>
          <router-link to="/register" class="btn">{{ t('register') }}</router-link>
          <router-link to="/login" class="btn deep">{{ t('logIn') }}</router-link>
        </template>
      </div>
    </div>
    <div class="converter">
      <CurrencyAmounts v-model="dinner" local="EUR" home="USD" :rate="RATE" />
      <div class="block deep hint">
        <p>{{ t('tryConvert') }}</p>
        <p>{{ t('exampleRate', { rate: formatRate(RATE, 'EUR', 'USD') }) }}</p>
      </div>
    </div>
  </section>

  <section class="container feature">
    <div class="stack">
      <h2>{{ t('showTripTitle') }}</h2>
      <p>{{ t('showTripText') }}</p>
    </div>
    <div class="sample">
      <div class="block main">
        <h3>{{ t('demoTrip') }}</h3>
        <p>{{ left < 0 ? t('overBudget') : t('leftToSpend') }}</p>
        <p class="amount">{{ formatShort(Math.abs(left), 'EUR') }}</p>
        <p>{{ t('about', { amount: formatRounded(Math.abs(left) * RATE, 'USD') }) }}</p>
      </div>
      <div class="bar" role="img" :aria-label="t('percentSpent', { percent: formatPercent(spent / BUDGET) })">
        <div :style="{ width: `${Math.min(spent / BUDGET, 1) * 100}%` }"></div>
      </div>
      <ul class="expenses">
        <li v-for="{ name, amount } in expenses" :key="name">
          <span>{{ t(name) }}</span>
          <strong class="digits">{{ formatAmount(amount, 'EUR') }}</strong>
          <span class="digits muted">{{ formatAmount(amount * RATE, 'USD') }}</span>
        </li>
      </ul>
    </div>
  </section>

  <section class="block second rates">
    <h2>{{ t('showRateTitle') }}</h2>
    <p>{{ t('showRateText') }}</p>
  </section>

  <section class="container feature">
    <div class="stack">
      <h2>{{ t('showThemesTitle') }}</h2>
      <p>{{ t('showThemesText') }}</p>
    </div>
    <ul class="themes">
      <li v-for="(name, theme) in THEMES" :key="theme">
        <button type="button" class="choice theme" :aria-pressed="ui.theme === theme" @click="ui.theme = theme">
          <span class="swatch" :data-theme="theme" aria-hidden="true">
            <span v-for="color in SWATCH" :key="color" :style="{ backgroundColor: `var(--color-${color})` }"></span>
          </span>
          {{ t(name) }}
        </button>
      </li>
    </ul>
  </section>

  <section class="container feature">
    <div class="stack">
      <h2>{{ t('showLanguagesTitle') }}</h2>
      <p>{{ t('showLanguagesText') }}</p>
      <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    </div>
    <ul class="languages">
      <li v-for="(name, code) in LANGUAGES" :key="code">
        <button type="button" class="choice" :lang="code" :aria-pressed="language === code" @click="changeLanguage(code)">{{ name }}</button>
      </li>
    </ul>
  </section>

  <section v-if="!auth.user" class="block third start">
    <h2>{{ t('startTitle') }}</h2>
    <router-link to="/register" class="btn deep">{{ t('register') }}</router-link>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatAmount, formatPercent, formatRate, formatRounded, formatShort } from '@/lib/format';
import { LANGUAGES, language, setLanguage, t, type Language, type MessageKey } from '@/lib/i18n';
import { useAuthStore } from '@/stores/auth';
import { THEMES, useUiStore } from '@/stores/ui';
import CurrencyAmounts from '@/components/CurrencyAmounts.vue';

// A sample trip. What is typed in the converter is its dinner
const RATE = 1.09;
const BUDGET = 1000;
const SWATCH = ['main', 'second', 'third', 'action'];

const auth = useAuthStore();
const ui = useUiStore();
const errorMessage = ref('');

const dinner = ref<number | null>(31);
const expenses = computed<{ name: MessageKey; amount: number }[]>(() => [
  { name: 'demoDinner', amount: dinner.value ?? 0 },
  { name: 'demoTram', amount: 3 },
  { name: 'demoMuseum', amount: 20 },
  { name: 'demoHotel', amount: 420 },
]);
const spent = computed(() => expenses.value.reduce((total, { amount }) => total + amount, 0));
const left = computed(() => BUDGET - spent.value);

const changeLanguage = async (code: Language) => {
  errorMessage.value = '';
  try {
    await setLanguage(code);
  } catch {
    errorMessage.value = t('saveFailed');
  }
};
</script>

<style scoped>
@import '@/assets/styles/pages/HomePage.css';
</style>
