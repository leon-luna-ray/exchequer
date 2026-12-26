<template>
  <svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true">
    <linearGradient id="logo-fade" gradientUnits="userSpaceOnUse" x1="0" y1="9" x2="0" y2="23">
      <stop class="logo-out" />
      <stop class="logo-back" offset="1" />
    </linearGradient>
    <rect class="logo-tile" width="32" height="32" rx="8" />
    <path
      fill="url(#logo-fade)"
      transform="translate(1.6 1.6) scale(.9)"
      d="M7 6h12V2.500L27 8l-8 5.500V10h-6v4h8v4h-8v4h12v4H13v3.500L5 24l4-2.750V10H7z"
    />
  </svg>
</template>

<style scoped>
@import '@/assets/styles/components/LogoMark.css';
</style>
