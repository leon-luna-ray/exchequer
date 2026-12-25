<template>
  <div class="container stack">
    <h1>{{ t('notFound') }}</h1>
    <p>{{ t('notFoundText') }}</p>
    <p><router-link to="/" class="btn">{{ t('goHome') }}</router-link></p>
  </div>
</template>

<script setup lang="ts">
import { t } from '@/lib/i18n';
</script>
