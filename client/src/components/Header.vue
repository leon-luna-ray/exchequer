<template>
  <header>
    <div class="container inner">
      <router-link to="/" class="logo">Exchequer</router-link>
      <nav aria-label="Main">
        <template v-if="auth.user">
          <span class="current-user">{{ auth.user.email }}</span>
          <router-link to="/dashboard">Dashboard</router-link>
          <button type="button" class="link-btn" @click="logOut">Logout</button>
        </template>
        <router-link v-else to="/login">Login</router-link>
        <button type="button" :aria-pressed="ui.isDark" @click="ui.toggleDark()">Dark</button>
      </nav>
    </div>
    <p v-if="errorMessage" role="alert" class="container">{{ errorMessage }}</p>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';

const router = useRouter();
const auth = useAuthStore();
const ui = useUiStore();
const errorMessage = ref('');

const logOut = async () => {
  errorMessage.value = '';
  try {
    await auth.logOut();
    router.push('/login');
  } catch {
    errorMessage.value = 'Could not log out. Please try again.';
  }
};
</script>

<style scoped>
@import '@/assets/styles/components/Header.css';
</style>
