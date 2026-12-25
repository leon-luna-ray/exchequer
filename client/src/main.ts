import { createApp } from 'vue';
import { createPinia } from 'pinia';
import '@/assets/styles/main.css';
import App from '@/App.vue';
import router from '@/router';

// Left behind by versions that kept the login token here
localStorage.removeItem('exchequer');

createApp(App).use(createPinia()).use(router).mount('#app');
