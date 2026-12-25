<template>
  <!-- For developers, so only in English -->
  <div class="container stack design" lang="en" dir="ltr">
    <div class="stack intro">
      <h1>Design system</h1>
      <p>
        Exchequer is styled with plain CSS: custom properties for the design tokens, cascade layers to keep order, and
        no framework. Pick a theme and everything here changes with it.
      </p>
    </div>
    <div class="narrow"><ThemePicker /></div>
    <section class="stack">
      <h2>Colors</h2>
      <ul class="colors">
        <li v-for="{ name, text } in COLORS" :key="name" :style="{ backgroundColor: `var(--color-${name})`, color: `var(--color-${text})` }">
          <code>--color-{{ name }}</code>
        </li>
      </ul>
    </section>
    <section class="stack">
      <h2>Type</h2>
      <p v-for="size in SIZES" :key="size" :style="{ fontSize: `var(--text-${size})` }">
        Seven days in Lisbon <code>--text-{{ size }}</code>
      </p>
      <p class="amount">€1,234.50 <code>.amount</code></p>
      <p class="digits">€1,234.50 <code>.digits</code></p>
    </section>
    <section class="stack">
      <h2>Space</h2>
      <div v-for="step in 7" :key="step" class="row">
        <div class="space" :style="{ width: `var(--space-${step})` }"></div>
        <code>--space-{{ step }}</code>
      </div>
    </section>
    <section class="stack">
      <h2>Buttons</h2>
      <div class="row">
        <button type="button">Action</button>
        <button type="button" class="btn deep">Deep</button>
        <button type="button" disabled>Disabled</button>
        <button type="button" class="link-btn">Link</button>
      </div>
    </section>
    <section class="stack narrow">
      <h2>Field</h2>
      <div class="field">
        <label for="design-field">What was it for?</label>
        <input id="design-field" type="text" value="Dinner">
      </div>
      <p class="error">An error message</p>
    </section>
    <section class="stack">
      <h2>Blocks</h2>
      <div class="blocks">
        <div v-for="color in ['main', 'second', 'third', 'deep']" :key="color" class="block" :class="color">
          <code>.block.{{ color }}</code>
          <p class="amount">€38.20</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import ThemePicker from '@/components/ThemePicker.vue';

const SIZES = ['sm', 'base', 'lg', 'xl', '2xl'];
const COLORS = [
  { name: 'main', text: 'on-main' },
  { name: 'second', text: 'on-block' },
  { name: 'third', text: 'on-block' },
  { name: 'soft', text: 'on-block' },
  { name: 'action', text: 'on-block' },
  { name: 'deep', text: 'on-deep' },
  { name: 'page', text: 'text' },
  { name: 'surface', text: 'text' },
  { name: 'line', text: 'text' },
];
</script>

<style scoped>
@import '@/assets/styles/pages/DesignPage.css';
</style>
