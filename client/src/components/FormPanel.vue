<template>
  <section class="form-panel">
    <h1 class="block main">{{ title }}</h1>
    <form class="stack" @submit.prevent="emit('submit')">
      <slot></slot>
    </form>
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string }>();
const emit = defineEmits<{ submit: [] }>();
</script>

<style scoped>
@import '@/assets/styles/components/FormPanel.css';
</style>
