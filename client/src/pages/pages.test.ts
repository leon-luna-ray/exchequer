import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import App from '@/App.vue';
import * as api from '@/lib/api';
import { setLanguage } from '@/lib/i18n';
import router from '@/router';
import type { Budget, Expense } from '@/types';

vi.mock('@/lib/api', async (importOriginal) => ({
  ...(await importOriginal<typeof api>()),
  fetchCurrentUser: vi.fn(),
  logInUser: vi.fn(),
  logOutUser: vi.fn(),
  registerUser: vi.fn(),
  fetchBudgets: vi.fn(),
  fetchBudget: vi.fn(),
  createBudget: vi.fn(),
  updateBudget: vi.fn(),
  deleteBudget: vi.fn(),
  createExpense: vi.fn(),
  deleteExpense: vi.fn(),
}));
const mocked = vi.mocked(api);

const user = { id: 'u1', email: 'you@example.com' };
const lisbon: Budget = { _id: 'b1', createdAt: '2026-05-01T12:00:00.000Z', title: 'Lisbon', amount: 1200, localCurrency: 'EUR', homeCurrency: 'USD', rate: 1.25, rateSource: 'auto', rateUpdatedAt: '2026-05-01T00:00:00.000Z', spent: 200 };
const old: Budget = { _id: 'b2', createdAt: '2023-11-01T12:00:00.000Z', title: 'Old trip', localCurrency: 'pesos' };
const dinner: Expense = { _id: 'e1', createdAt: new Date().toISOString(), description: 'Dinner', amount: 31, rate: 1.25 };
const openLisbon: Budget = { ...lisbon, spent: undefined, transactions: [dinner] };
const serverError = (error: string) => ({ isAxiosError: true, response: { status: 400, data: { error } } });

enableAutoUnmount(afterEach);

beforeEach(async () => {
  vi.resetAllMocks();
  localStorage.clear();
  await setLanguage('en');
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  mocked.fetchCurrentUser.mockResolvedValue(null);
  mocked.fetchBudgets.mockResolvedValue([lisbon, old]);
});

const open = async (path: string) => {
  const pinia = createPinia();
  setActivePinia(pinia);
  // Leave first, so opening the same page again still counts as a visit
  await router.replace('/nowhere');
  await router.replace(path);
  const page = mount(App, { global: { plugins: [pinia, router] }, attachTo: document.body });
  await flushPromises();
  return page;
};

const openAsUser = (path: string) => {
  mocked.fetchCurrentUser.mockResolvedValue(user);
  return open(path);
};
const openDashboard = () => openAsUser('/dashboard');

describe('login', () => {
  const logIn = async (page: Awaited<ReturnType<typeof open>>) => {
    await page.get('#email').setValue('you@example.com');
    await page.get('#password').setValue('password123');
    await page.get('main form').trigger('submit');
    await flushPromises();
  };

  it('opens the dashboard', async () => {
    mocked.logInUser.mockResolvedValue(user);
    const page = await open('/login');
    await logIn(page);
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/dashboard'));
    expect(page.text()).toContain('you@example.com');
  });

  it('shows why it failed and clears the password', async () => {
    mocked.logInUser.mockRejectedValue(serverError('Authentication failed'));
    const page = await open('/login');
    await logIn(page);
    expect(page.get('[role=alert]').text()).toBe('Wrong email or password.');
    expect((page.get('#password').element as HTMLInputElement).value).toBe('');
  });

  it('is required for the dashboard', async () => {
    await open('/dashboard');
    expect(router.currentRoute.value.path).toBe('/login');
    expect(mocked.fetchBudgets).not.toHaveBeenCalled();
  });
});

describe('sign up', () => {
  const signUp = async (confirmPassword: string) => {
    const page = await open('/register');
    await page.get('#email').setValue('you@example.com');
    await page.get('#password').setValue('password123');
    await page.get('#confirm-password').setValue(confirmPassword);
    await page.get('main form').trigger('submit');
    await flushPromises();
    return page;
  };

  it('checks that the passwords match', async () => {
    const page = await signUp('different123');
    expect(page.get('[role=alert]').text()).toBe('Passwords do not match');
    expect(mocked.registerUser).not.toHaveBeenCalled();
  });

  it.each([
    ['Too many attempts, please try again later', 'Too many attempts, please try again later.'],
    ['Something new', 'Registration failed. Please try again.'],
  ])('explains "%s"', async (reason, message) => {
    mocked.registerUser.mockRejectedValue(serverError(reason));
    expect((await signUp('password123')).get('[role=alert]').text()).toBe(message);
  });

  it('goes to login with a message', async () => {
    const page = await signUp('password123');
    await vi.waitFor(() => expect(page.find('[role=status]').text()).toContain('Your account is ready'));
  });
});

describe('trips', () => {
  it('shows what is left in both currencies', async () => {
    const page = await openDashboard();
    const items = page.findAll('.trips li');
    expect(items).toHaveLength(2);
    expect(items[0]!.text()).toContain('€1,000');
    expect(items[0]!.text()).toContain('about $1,250');
    expect(items[1]!.text()).toBe('Old trip');
  });

  it('says when there are none', async () => {
    mocked.fetchBudgets.mockResolvedValue([]);
    expect((await openDashboard()).text()).toContain('No trips yet.');
  });

  it('says when they could not be loaded', async () => {
    mocked.fetchBudgets.mockRejectedValue(new Error('offline'));
    expect((await openDashboard()).get('[role=alert]').text()).toContain('Could not load your trips');
  });

  it('are added with the home currency of the last one', async () => {
    mocked.createBudget.mockResolvedValue({ ...lisbon, _id: 'b3', title: 'Tokyo' });
    mocked.fetchBudget.mockResolvedValue({ ...lisbon, _id: 'b3', title: 'Tokyo' });
    const page = await openAsUser('/budget/new');
    await page.get('#title').setValue('Tokyo');
    await page.get('#localCurrency').setValue('JPY');
    await page.get('#amount').setValue('12,000');
    await page.get('.form-budget form').trigger('submit');
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/budget/b3'));
    expect(mocked.createBudget).toHaveBeenCalledWith({
      title: 'Tokyo', description: '', amount: 12000, localCurrency: 'JPY', homeCurrency: 'USD',
    });
  });

  it('logs out', async () => {
    const page = await openDashboard();
    await page.get('.log-out').trigger('click');
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/login'));
    expect(page.text()).not.toContain('you@example.com');
  });
});

describe('one trip', () => {
  const openTrip = (budget: Budget) => {
    mocked.fetchBudget.mockResolvedValue(budget);
    return openAsUser(`/budget/${budget._id}`);
  };

  it('shows what is left and each expense', async () => {
    const page = await openTrip(openLisbon);
    expect(page.get('h1').text()).toBe('Lisbon');
    expect(page.get('.left').text()).toBe('€1,169');
    expect(page.get('.expense').text()).toContain('$38.75');
    expect(page.get('.rate').text()).toContain('€1 = $1.25');
  });

  it('says when it is over budget', async () => {
    const page = await openTrip({ ...openLisbon, amount: 20 });
    expect(page.get('.overview').text()).toContain('Over budget');
    expect(page.get('.left').text()).toBe('€11');
  });

  it('asks an older trip for its currencies', async () => {
    mocked.updateBudget.mockResolvedValue({ ...old, localCurrency: 'MXN', homeCurrency: 'USD' });
    const page = await openTrip(old);
    expect(page.find('.add').exists()).toBe(false);
    await page.get('#localCurrency').setValue('MXN');
    await page.get('#homeCurrency').setValue('USD');
    await page.get('.settings form').trigger('submit');
    await flushPromises();
    expect(mocked.updateBudget).toHaveBeenCalledWith('b2', { localCurrency: 'MXN', homeCurrency: 'USD' });
    expect(page.find('.add').exists()).toBe(true);
  });

  it('edits a small rate the way round it is shown', async () => {
    mocked.updateBudget.mockResolvedValue(openLisbon);
    const page = await openTrip({ ...openLisbon, localCurrency: 'JPY', rate: 0.00625 });
    expect(page.get('.rate').text()).toContain('$1 = ¥160');
    await page.get('.rate .link-btn').trigger('click');
    expect((page.get('#rate').element as HTMLInputElement).value).toBe('160');
    await page.get('#rate').setValue('200');
    await page.get('.rate-form').trigger('submit');
    expect(mocked.updateBudget).toHaveBeenCalledWith('b1', { rate: 0.005 });
  });

  it('deletes an expense or the trip only after a yes', async () => {
    mocked.deleteExpense.mockResolvedValue({ ...openLisbon, transactions: [] });
    const page = await openTrip(openLisbon);
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await page.get('[aria-label="Delete Dinner"]').trigger('click');
    expect(mocked.deleteExpense).not.toHaveBeenCalled();

    confirm.mockReturnValue(true);
    await page.get('[aria-label="Delete Dinner"]').trigger('click');
    await flushPromises();
    expect(mocked.deleteExpense).toHaveBeenCalledWith('b1', 'e1');
    expect(page.text()).toContain('No expenses yet.');

    await page.get('.settings .btn.deep').trigger('click');
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/dashboard'));
    expect(mocked.deleteBudget).toHaveBeenCalledWith('b1');
  });
});

describe('adding an expense', () => {
  const openForm = (budget = openLisbon) => {
    mocked.fetchBudget.mockResolvedValue(budget);
    return openAsUser('/budget/b1/add');
  };
  type Page = Awaited<ReturnType<typeof open>>;
  const valueOf = (page: Page, id: string) => (page.get(id).element as HTMLInputElement).value;

  it('converts both ways and saves in the local currency', async () => {
    mocked.createExpense.mockResolvedValue(openLisbon);
    const page = await openForm();
    await page.get('#local').setValue('10');
    expect(valueOf(page, '#home')).toBe('12.50');
    await page.get('#home').setValue('25');
    expect(valueOf(page, '#local')).toBe('20.00');
    expect(page.get('.after').text()).toContain('€1,149.00');

    await page.get('.add-expense #description').setValue('Museum');
    await page.get('.add-expense form').trigger('submit');
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/budget/b1'));
    expect(mocked.createExpense).toHaveBeenCalledWith('b1', { description: 'Museum', amount: 20 });
  });

  it('swaps which currency comes first, and keeps the amounts', async () => {
    const page = await openForm();
    await page.get('#local').setValue('10');
    await page.get('.swap').trigger('click');
    expect(page.findAll('.price input').map(({ element }) => element.id)).toEqual(['home', 'local']);
    expect(valueOf(page, '#home')).toBe('12.50');
  });

  it('works without a rate', async () => {
    const page = await openForm({ ...openLisbon, rate: undefined });
    expect(page.find('#home').exists()).toBe(false);
    expect(page.text()).toContain('No exchange rate yet');
  });

  it('needs an amount', async () => {
    const page = await openForm();
    await page.get('.add-expense form').trigger('submit');
    expect(page.get('.details [role=alert]').text()).toBe('Please enter an amount above 0');
    expect(mocked.createExpense).not.toHaveBeenCalled();
  });
});

describe('home', () => {
  it('has a sample trip that follows the converter', async () => {
    const page = await open('/');
    expect(page.get('.sample').text()).toContain('€526');
    await page.get('#home').setValue('109');
    expect((page.get('#local').element as HTMLInputElement).value).toBe('100.00');
    expect(page.get('.sample').text()).toContain('€457');
  });

  it('lets people try a theme and a language', async () => {
    const page = await open('/');
    await page.findAll('.themes button')[5]!.trigger('click');
    expect(document.documentElement.dataset.theme).toBe('petrol');
    await page.get('.languages [lang=es]').trigger('click');
    await vi.waitFor(() => expect(document.documentElement.lang).toBe('es'));
    await flushPromises();
    expect(page.get('.sample').text()).toContain('Lisboa');
  });
});

describe('menu', () => {
  it('changes the color theme and remembers it', async () => {
    const page = await open('/');
    expect(document.documentElement.dataset.theme).toBe('classic');
    await page.get('.theme-select').setValue('petrol');
    expect(document.documentElement.dataset.theme).toBe('petrol');
    expect(localStorage.getItem('exchequer-theme')).toBe('petrol');
  });

  it('follows the device until light or dark is chosen', async () => {
    const page = await open('/');
    expect((page.get('#appearance').element as HTMLSelectElement).value).toBe('auto');
    expect(document.documentElement.classList).not.toContain('dark');
    await page.get('#appearance').setValue('dark');
    expect(document.documentElement.classList).toContain('dark');
  });

  it('changes the language, the direction and the page title', async () => {
    const page = await open('/login');
    await page.get('#language').setValue('ar');
    await vi.waitFor(() => expect(document.documentElement.dir).toBe('rtl'));
    await flushPromises();
    expect(page.get('h1').text()).toBe('تسجيل الدخول');
    expect(document.title).toBe('تسجيل الدخول | Exchequer');
    expect(localStorage.getItem('exchequer-language')).toBe('ar');
  });
});

describe('other pages', () => {
  it('has a page for unknown addresses', async () => {
    expect((await open('/nope')).get('h1').text()).toBe('Page not found');
    expect(document.title).toBe('Page not found | Exchequer');
  });
});
