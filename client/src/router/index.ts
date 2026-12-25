import { nextTick, watchEffect } from 'vue';
import { START_LOCATION, createRouter, createWebHistory } from 'vue-router';
import { t, type MessageKey } from '@/lib/i18n';
import { useAuthStore } from '@/stores/auth';

declare module 'vue-router' {
  interface RouteMeta {
    title?: MessageKey;
    needsLogin?: boolean;
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Home', component: () => import('@/pages/HomePage.vue') },
    { path: '/login', name: 'Login', component: () => import('@/pages/LoginPage.vue'), meta: { title: 'logIn' } },
    { path: '/register', name: 'Register', component: () => import('@/pages/SignupPage.vue'), meta: { title: 'register' } },
    { path: '/dashboard', name: 'Dashboard', component: () => import('@/pages/DashboardPage.vue'), meta: { title: 'yourTrips', needsLogin: true } },
    { path: '/budget/new', name: 'NewBudget', component: () => import('@/pages/NewBudgetPage.vue'), meta: { title: 'newTrip', needsLogin: true } },
    { path: '/budget/:id', name: 'BudgetDetail', component: () => import('@/pages/BudgetDetailPage.vue'), props: true, meta: { title: 'trip', needsLogin: true } },
    { path: '/budget/:id/add', name: 'AddExpense', component: () => import('@/pages/AddExpensePage.vue'), props: true, meta: { title: 'addExpense', needsLogin: true } },
    { path: '/design', name: 'Design', component: () => import('@/pages/DesignPage.vue'), meta: { title: 'designSystem' } },
    { path: '/:path(.*)*', name: 'NotFound', component: () => import('@/pages/NotFoundPage.vue'), meta: { title: 'notFound' } },
  ],
});

router.beforeEach(async (to) => {
  if (!to.meta.needsLogin) return;
  const auth = useAuthStore();
  await auth.load();
  if (!auth.user) return '/login';
});

router.afterEach(async (to, from) => {
  // Without this, keyboard and screen reader users are left on a link that is gone
  if (from === START_LOCATION || to.path === from.path) return;
  await nextTick();
  document.getElementById('main')?.focus();
});

// Follows both the page and the language
watchEffect(() => {
  const { title } = router.currentRoute.value.meta;
  document.title = title ? `${t(title)} | Exchequer` : t('siteTitle');
});

export default router;
