import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import App from '@/App.vue';
import * as api from '@/lib/api';
import router from '@/router';
import type { Budget } from '@/types';

vi.mock('@/lib/api', async (importOriginal) => ({
  ...(await importOriginal<typeof api>()),
  fetchCurrentUser: vi.fn(),
  logInUser: vi.fn(),
  logOutUser: vi.fn(),
  registerUser: vi.fn(),
  fetchBudgets: vi.fn(),
  fetchBudget: vi.fn(),
  createBudget: vi.fn(),
  deleteBudget: vi.fn(),
}));
const mocked = vi.mocked(api);

const user = { id: 'u1', email: 'you@example.com' };
const lisbon: Budget = { _id: 'b1', createdAt: '2026-05-01T12:00:00.000Z', title: 'Lisbon', amount: 1200, localCurrency: 'EUR' };
const old: Budget = { _id: 'b2', createdAt: '2023-11-01T12:00:00.000Z', title: 'Old trip' };
const serverError = (error: string) => ({ isAxiosError: true, response: { status: 400, data: { error } } });

enableAutoUnmount(afterEach);

beforeEach(() => {
  vi.resetAllMocks();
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

const openDashboard = () => {
  mocked.fetchCurrentUser.mockResolvedValue(user);
  return open('/dashboard');
};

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

  it("shows the server's reason", async () => {
    mocked.registerUser.mockRejectedValue(serverError('Email is taken'));
    expect((await signUp('password123')).get('[role=alert]').text()).toBe('Email is taken');
  });

  it('goes to login with a message', async () => {
    const page = await signUp('password123');
    await vi.waitFor(() => expect(page.find('[role=status]').text()).toContain('Your account is ready'));
  });
});

describe('dashboard', () => {
  it('lists budgets, with or without an amount', async () => {
    const page = await openDashboard();
    const items = page.findAll('.budget-list li');
    expect(items).toHaveLength(2);
    expect(items[0]!.text()).toContain('1,200');
    expect(items[1]!.text()).toBe('Old tripDelete');
  });

  it('says when there are none', async () => {
    mocked.fetchBudgets.mockResolvedValue([]);
    expect((await openDashboard()).text()).toContain('No budgets yet.');
  });

  it('says when they could not be loaded', async () => {
    mocked.fetchBudgets.mockRejectedValue(new Error('offline'));
    expect((await openDashboard()).get('[role=alert]').text()).toContain('Could not load your budgets');
  });

  it('adds a budget to the top and empties the form', async () => {
    mocked.createBudget.mockResolvedValue({ ...lisbon, _id: 'b3', title: 'Tokyo' });
    const page = await openDashboard();
    await page.get('#title').setValue('Tokyo');
    await page.get('#amount').setValue('300.5');
    await page.get('.form-budget').trigger('submit');
    await flushPromises();
    expect(mocked.createBudget).toHaveBeenCalledWith({ title: 'Tokyo', description: '', amount: 300.5, localCurrency: '' });
    expect(page.get('.budget-list li').text()).toContain('Tokyo');
    expect((page.get('#title').element as HTMLInputElement).value).toBe('');
  });

  it('deletes only after a yes', async () => {
    const page = await openDashboard();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await page.get('[aria-label="Delete Lisbon"]').trigger('click');
    expect(mocked.deleteBudget).not.toHaveBeenCalled();

    confirm.mockReturnValue(true);
    await page.get('[aria-label="Delete Lisbon"]').trigger('click');
    await flushPromises();
    expect(mocked.deleteBudget).toHaveBeenCalledWith('b1');
    expect(page.findAll('.budget-list li')).toHaveLength(1);
  });

  it('logs out', async () => {
    const page = await openDashboard();
    await page.get('header .link-btn').trigger('click');
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/login'));
    expect(page.text()).not.toContain('you@example.com');
  });
});

describe('other pages', () => {
  it('shows one budget', async () => {
    mocked.fetchCurrentUser.mockResolvedValue(user);
    mocked.fetchBudget.mockResolvedValue(lisbon);
    const page = await open('/budget/b1');
    expect(page.get('h1').text()).toBe('Lisbon');
    expect(page.text()).toContain('1,200');
  });

  it('has a page for unknown addresses', async () => {
    expect((await open('/nope')).get('h1').text()).toBe('Page not found');
    expect(document.title).toBe('Page not found | Exchequer');
  });
});
