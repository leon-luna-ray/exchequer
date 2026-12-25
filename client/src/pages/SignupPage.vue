<template>
  <div class="centered-content">
    <FormPanel title="Register" @submit="submit">
      <label for="email">Email</label>
      <input id="email" v-model="form.email" type="email" autocomplete="email" required>

      <label for="password">Password (at least 8 characters)</label>
      <input id="password" v-model="form.password" type="password" autocomplete="new-password" minlength="8" required>

      <label for="confirm-password">Confirm password</label>
      <input id="confirm-password" v-model="form.confirmPassword" type="password" autocomplete="new-password" required>

      <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
      <div class="btn-wrap">
        <button type="submit">Submit</button>
      </div>
    </FormPanel>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { getErrorMessage, registerUser } from '@/lib/api';
import FormPanel from '@/components/FormPanel.vue';

const router = useRouter();
const form = ref({ email: '', password: '', confirmPassword: '' });
const errorMessage = ref('');

const submit = async () => {
  errorMessage.value = '';
  if (form.value.password !== form.value.confirmPassword) {
    errorMessage.value = 'Passwords do not match';
    return;
  }
  try {
    await registerUser(form.value);
    router.push('/login?registered');
  } catch (error) {
    errorMessage.value = getErrorMessage(error) ?? 'Registration failed. Please try again.';
  }
};
</script>
