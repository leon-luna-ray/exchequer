import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const answer = {
  result: 'success',
  time_last_update_unix: 1_798_156_951,
  time_next_update_unix: 1_798_245_341,
  rates: { USD: 1, EUR: 0.8, JPY: 160 },
};
const fetchMock = vi.fn();
let getRate: typeof import('../lib/rates.ts').getRate;

beforeEach(async () => {
  vi.useFakeTimers({ now: 1_798_160_000_000, toFake: ['Date'] });
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset().mockImplementation(async () => Response.json(answer));
  // A new copy each time, because rates are kept between calls
  vi.resetModules();
  ({ getRate } = await import('../lib/rates.ts'));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('works out any pair from one request', async () => {
  const [toDollars, toYen] = await Promise.all([getRate('EUR', 'USD'), getRate('EUR', 'JPY')]);
  expect(toDollars).toEqual({ rate: 1.25, updatedAt: new Date(answer.time_last_update_unix * 1000) });
  expect(toYen?.rate).toBe(200);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it('has no rate for a currency it does not know', async () => {
  expect(await getRate('EUR', 'XXX')).toBeNull();
});

it('keeps the last rates when the service is down, and waits before trying again', async () => {
  await getRate('EUR', 'USD');
  vi.setSystemTime(1_798_250_000_000);
  fetchMock.mockRejectedValue(new Error('down'));

  expect((await getRate('EUR', 'USD'))?.rate).toBe(1.25);
  await getRate('EUR', 'USD');
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it('has no rate when the service has never answered', async () => {
  fetchMock.mockResolvedValue(new Response('', { status: 429 }));
  expect(await getRate('EUR', 'USD')).toBeNull();
});
