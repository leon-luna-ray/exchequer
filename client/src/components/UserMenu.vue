<template>
  <button type="button" class="link-btn menu-button" popovertarget="user-menu" :aria-label="t('menu')">
    <IconMenu />
  </button>
  <div id="user-menu" ref="menu" popover class="menu">
    <div v-if="auth.user">
      <p class="email muted">{{ auth.user.email }}</p>
      <nav :aria-label="t('menu')">
        <router-link to="/dashboard">{{ t('yourTrips') }}</router-link>
      </nav>
    </div>

    <ThemePicker />

    <div class="field">
      <label for="appearance">{{ t('appearance') }}</label>
      <select id="appearance" v-model="ui.appearance">
        <option value="auto">{{ t('system') }}</option>
        <option value="light">{{ t('light') }}</option>
        <option value="dark">{{ t('dark') }}</option>
      </select>
    </div>

    <div class="field">
      <label for="language">{{ t('language') }}</label>
      <select id="language" :value="language" @change="changeLanguage">
        <option v-for="(name, code) in LANGUAGES" :key="code" :value="code" :lang="code">{{ name }}</option>
      </select>
    </div>

    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    <button v-if="auth.user" type="button" class="btn deep log-out" @click="logOut">{{ t('logOut') }}</button>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { LANGUAGES, language, setLanguage, t, type Language } from '@/lib/i18n';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import ThemePicker from '@/components/ThemePicker.vue';
import IconMenu from '@/components/icons/IconMenu.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const ui = useUiStore();
const menu = useTemplateRef('menu');
const errorMessage = ref('');

watch(() => route.path, () => menu.value?.hidePopover?.());

const changeLanguage = async (event: Event) => {
  const select = event.target as HTMLSelectElement;
  errorMessage.value = '';
  try {
    await setLanguage(select.value as Language);
  } catch {
    // The file for that language could not be loaded
    select.value = language.value;
    errorMessage.value = t('saveFailed');
  }
};

const logOut = async () => {
  errorMessage.value = '';
  try {
    await auth.logOut();
    router.push('/login');
  } catch {
    errorMessage.value = t('logOutFailed');
  }
};
</script>

<style scoped>
@import '@/assets/styles/components/UserMenu.css';
</style>
