<template>
  <div class="centered-content">
    <FormPanel title="Login" @submit="submit">
      <p v-if="message" role="status" class="notice">{{ message }}</p>
      <label for="email">Email</label>
      <input id="email" v-model="email" type="email" autocomplete="email" required>

      <label for="password">Password</label>
      <input id="password" v-model="password" type="password" autocomplete="current-password" required>

      <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
      <div class="btn-wrap">
        <button type="submit">Login</button>
      </div>
      <p class="message">
        Don't have an account?
        <router-link to="/register">Click here to register</router-link>
      </p>
    </FormPanel>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import FormPanel from '@/components/FormPanel.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const email = ref('');
const password = ref('');
const errorMessage = ref('');

const message = computed(() => {
  if ('registered' in route.query) return 'Your account is ready. You can log in now.';
  if ('expired' in route.query) return 'Your login has expired. Please log in again.';
  return '';
});

const submit = async () => {
  errorMessage.value = '';
  try {
    await auth.logIn({ email: email.value, password: password.value });
    router.push('/dashboard');
  } catch (error) {
    password.value = '';
    const reason = getErrorMessage(error);
    errorMessage.value = reason === 'Authentication failed'
      ? 'Wrong email or password.'
      : reason ?? 'Login failed. Please try again.';
  }
};
</script>
