import { createApp } from 'vue';
import { createPinia } from 'pinia';
import '@/assets/styles/main.css';
import App from '@/App.vue';
import { loadPreferredLanguage } from '@/lib/i18n';
import router from '@/router';

// Left behind by versions that kept the login token here
localStorage.removeItem('exchequer');

await loadPreferredLanguage();

createApp(App).use(createPinia()).use(router).mount('#app');
