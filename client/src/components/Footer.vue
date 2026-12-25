<template>
  <footer>
    <div class="inner">
      <span>This app is in development. <span aria-hidden="true">🚧</span></span>
      <span>©{{ year }} <a href="https://www.rayluna.dev/" target="_blank">Ray Luna</a></span>
    </div>
  </footer>
</template>

<script setup lang="ts">
const year = new Date().getFullYear();
</script>

<style scoped>
@import '@/assets/styles/components/Footer.css';
</style>
