<template>
  <div id="vue-app">
    <a href="#main" class="btn skip-link">Skip to content</a>
    <div>
      <Header />
      <main id="main" tabindex="-1">
        <RouterView />
      </main>
    </div>
    <Footer />
  </div>
</template>

<script setup lang="ts">
import { watch } from 'vue';
import { RouterView } from 'vue-router';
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
