// Free, no key, updated once a day. Its terms allow caching and ask for a link
// on pages that use the rates, which is in the client's footer.
// https://www.exchangerate-api.com/docs/free
const RATES_URL = 'https://open.er-api.com/v6/latest/USD';

const MINUTE = 60 * 1000;
const TIMEOUT = 4000;
const RETRY_AFTER = 5 * MINUTE;
const MIN_CACHE = 60 * MINUTE;

interface Rates {
  perDollar: Record<string, number>;
  updatedAt: Date;
}

export interface Rate {
  rate: number;
  updatedAt: Date;
}

// Every pair is worked out from one list of dollar rates, so the whole app
// needs about one request a day.
let saved: Rates | null = null;
let nextFetch = 0;
let fetching: Promise<void> | null = null;

const fetchRates = async () => {
  try {
    const response = await fetch(RATES_URL, { signal: AbortSignal.timeout(TIMEOUT) });
    if (!response.ok) throw new Error(`Status ${response.status}`);

    const data = await response.json();
    if (data.result !== 'success') throw new Error('Unexpected response');

    saved = { perDollar: data.rates, updatedAt: new Date(data.time_last_update_unix * 1000) };
    nextFetch = Math.max(data.time_next_update_unix * 1000, Date.now() + MIN_CACHE);
  } catch (error) {
    // The last rates are kept, and requests don't wait for a service that is down
    console.error('Error fetching exchange rates:', error);
    nextFetch = Date.now() + RETRY_AFTER;
  }
};

/** How much 1 unit of `from` is worth in `to`, or null when that isn't known. */
export const getRate = async (from: string, to: string): Promise<Rate | null> => {
  if (from === to) return { rate: 1, updatedAt: new Date() };

  if (Date.now() >= nextFetch) {
    fetching ??= fetchRates().finally(() => {
      fetching = null;
    });
    await fetching;
  }

  const fromRate = saved?.perDollar[from];
  const toRate = saved?.perDollar[to];
  if (!saved || !fromRate || !toRate) return null;
  return { rate: toRate / fromRate, updatedAt: saved.updatedAt };
};
