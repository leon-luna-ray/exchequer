<template>
  <div id="vue-app">
    <a href="#main" class="btn skip-link">{{ t('skipToContent') }}</a>
    <Header />
    <main id="main" tabindex="-1">
      <RouterView />
    </main>
    <Footer />
  </div>
</template>

<script setup lang="ts">
import { watch } from 'vue';
import { RouterView } from 'vue-router';
import { t } from '@/lib/i18n';
import { useAuthStore } from '@/stores/auth';
import { useBudgetStore } from '@/stores/budget';

import Header from '@/components/Header.vue';
import Footer from '@/components/Footer.vue';

const auth = useAuthStore();
const budgets = useBudgetStore();

auth.load();

watch(() => auth.user, (user) => {
  if (!user) budgets.clear();
});
</script>
