<template>
  <section class="form-panel flex-col-1">
    <h1>{{ title }}</h1>
    <form @submit.prevent="emit('submit')">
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
