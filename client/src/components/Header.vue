<template>
  <header>
    <div class="container">
      <router-link to="/" class="logo" lang="en">
        <LogoMark />
        Exchequer
      </router-link>
      <div class="header-actions">
        <router-link v-if="!auth.user" to="/login">{{ t('logIn') }}</router-link>
        <UserMenu />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { t } from '@/lib/i18n';
import { useAuthStore } from '@/stores/auth';
import LogoMark from '@/components/icons/LogoMark.vue';
import UserMenu from '@/components/UserMenu.vue';

const auth = useAuthStore();
</script>

<style scoped>
@import '@/assets/styles/components/Header.css';
</style>
