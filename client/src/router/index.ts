import { nextTick } from 'vue';
import { START_LOCATION, createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

declare module 'vue-router' {
  interface RouteMeta {
    title?: string;
    needsLogin?: boolean;
  }
}

const SITE_TITLE = 'Exchequer | Travel budget tracker';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Home', component: () => import('@/pages/HomePage.vue') },
    { path: '/login', name: 'Login', component: () => import('@/pages/LoginPage.vue'), meta: { title: 'Login' } },
    { path: '/register', name: 'Register', component: () => import('@/pages/SignupPage.vue'), meta: { title: 'Register' } },
    { path: '/dashboard', name: 'Dashboard', component: () => import('@/pages/DashboardPage.vue'), meta: { title: 'Dashboard', needsLogin: true } },
    { path: '/budget/:id', name: 'BudgetDetail', component: () => import('@/pages/BudgetDetailPage.vue'), props: true, meta: { title: 'Budget', needsLogin: true } },
    { path: '/:path(.*)*', name: 'NotFound', component: () => import('@/pages/NotFoundPage.vue'), meta: { title: 'Page not found' } },
  ],
});

router.beforeEach(async (to) => {
  if (!to.meta.needsLogin) return;
  const auth = useAuthStore();
  await auth.load();
  if (!auth.user) return '/login';
});

router.afterEach(async (to, from) => {
  document.title = to.meta.title ? `${to.meta.title} | Exchequer` : SITE_TITLE;

  // Without this, keyboard and screen reader users are left on a link that is gone
  if (from === START_LOCATION || to.path === from.path) return;
  await nextTick();
  document.getElementById('main')?.focus();
});

export default router;
