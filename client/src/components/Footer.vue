<template>
  <footer>
    <!-- The service asks for this link on pages that use its rates -->
    <a href="https://www.exchangerate-api.com" target="_blank">{{ t('ratesBy') }}</a>
    <span>©{{ year }} <a href="https://www.rayluna.dev/" target="_blank">Ray Luna</a></span>
  </footer>
</template>

<script setup lang="ts">
import { t } from '@/lib/i18n';

const year = new Date().getFullYear();
</script>

<style scoped>
@import '@/assets/styles/components/Footer.css';
</style>
