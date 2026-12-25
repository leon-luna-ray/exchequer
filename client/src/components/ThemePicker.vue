<template>
  <div class="field">
    <label :for="id">{{ t('colorTheme') }}</label>
    <select :id="id" v-model="ui.theme" class="theme-select">
      <option v-for="(name, theme) in THEMES" :key="theme" :value="theme">{{ t(name) }}</option>
    </select>
  </div>
</template>

<script setup lang="ts">
import { useId } from 'vue';
import { t } from '@/lib/i18n';
import { THEMES, useUiStore } from '@/stores/ui';

const ui = useUiStore();
const id = useId(); // the design page shows a second one
</script>
