<template>
  <FormPanel :title="t('logIn')" @submit="submit">
    <p v-if="message" role="status" class="notice">{{ message }}</p>
    <div class="field">
      <label for="email">{{ t('email') }}</label>
      <input id="email" v-model="email" type="email" autocomplete="email" required>
    </div>
    <div class="field">
      <label for="password">{{ t('password') }}</label>
      <input id="password" v-model="password" type="password" autocomplete="current-password" required>
    </div>
    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    <button type="submit">{{ t('logIn') }}</button>
    <p>
      {{ t('noAccount') }}
      <router-link to="/register" class="text-link">{{ t('registerLink') }}</router-link>
    </p>
  </FormPanel>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getErrorMessage } from '@/lib/api';
import { t } from '@/lib/i18n';
import { useAuthStore } from '@/stores/auth';
import FormPanel from '@/components/FormPanel.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const email = ref('');
const password = ref('');
const errorMessage = ref('');

const message = computed(() => {
  if ('registered' in route.query) return t('accountReady');
  if ('expired' in route.query) return t('loginExpired');
  return '';
});

const submit = async () => {
  errorMessage.value = '';
  try {
    await auth.logIn({ email: email.value, password: password.value });
    router.push('/dashboard');
  } catch (error) {
    password.value = '';
    errorMessage.value = getErrorMessage(error, 'loginFailed');
  }
};
</script>
