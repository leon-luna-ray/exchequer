<template>
  <FormPanel :title="t('register')" @submit="submit">
    <div class="field">
      <label for="email">{{ t('email') }}</label>
      <input id="email" v-model="form.email" type="email" autocomplete="email" required>
    </div>
    <div class="field">
      <label for="password">{{ t('newPassword') }}</label>
      <input id="password" v-model="form.password" type="password" autocomplete="new-password" minlength="8" required>
    </div>
    <div class="field">
      <label for="confirm-password">{{ t('confirmPassword') }}</label>
      <input id="confirm-password" v-model="form.confirmPassword" type="password" autocomplete="new-password" required>
    </div>
    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    <button type="submit">{{ t('register') }}</button>
  </FormPanel>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { getErrorMessage, registerUser } from '@/lib/api';
import { t } from '@/lib/i18n';
import FormPanel from '@/components/FormPanel.vue';

const router = useRouter();
const form = ref({ email: '', password: '', confirmPassword: '' });
const errorMessage = ref('');

const submit = async () => {
  errorMessage.value = '';
  if (form.value.password !== form.value.confirmPassword) {
    errorMessage.value = t('passwordsDiffer');
    return;
  }
  try {
    await registerUser(form.value);
    router.push('/login?registered');
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'registerFailed');
  }
};
</script>
