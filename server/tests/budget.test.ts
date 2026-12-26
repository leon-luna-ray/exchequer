import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import app from '../app.ts';
import { getRate } from '../lib/rates.ts';
import Budget from '../models/Budget.ts';
import { logInAs } from './helpers.ts';

vi.mock('../lib/rates.ts', () => ({ getRate: vi.fn() }));

const URL = '/api/v1/budget';
const trip = { title: 'Tokyo', description: 'Spring', amount: 2500.5, localCurrency: 'JPY', homeCurrency: 'USD' };
const updatedAt = new Date('2026-12-25T00:00:00.000Z');

beforeEach(() => {
  vi.mocked(getRate).mockReset().mockResolvedValue({ rate: 0.0065, updatedAt });
});

describe('budgets', () => {
  it.each(['get', 'post'] as const)('needs a login to %s', async (method) => {
    await request(app)[method](URL).expect(401);
  });

  it('saves a budget with its amount and lists the newest first', async () => {
    const { agent } = await logInAs();
    await agent.post(URL).send(trip).expect(201);
    await agent.post(URL).send({ ...trip, title: 'Lisbon' }).expect(201);

    const { body } = await agent.get(URL).expect(200);
    expect(body.map(({ title }: { title: string }) => title)).toEqual(['Lisbon', 'Tokyo']);

    const detail = await agent.get(`${URL}/${body[1]._id}`).expect(200);
    expect(detail.body).toMatchObject(trip);
  });

  it.each([
    ['no amount', { amount: undefined }],
    ['text as the amount', { amount: '100' }],
    ['a negative amount', { amount: -1 }],
    ['no title', { title: ' ' }],
    ['a currency that is not a code', { localCurrency: 'pesos' }],
    ['a code that is not in ISO 4217', { localCurrency: 'ABC' }],
    ['no home currency', { homeCurrency: undefined }],
  ])('rejects %s', async (_, change) => {
    const { agent } = await logInAs();
    await agent.post(URL).send({ ...trip, ...change }).expect(400);
    expect(await Budget.countDocuments()).toBe(0);
  });

  it('ignores an owner sent with the budget', async () => {
    const { agent, user } = await logInAs();
    await agent.post(URL).send({ ...trip, userId: '64b000000000000000000000' }).expect(201);
    expect((await Budget.findOne())?.userId.toString()).toBe(user.id);
  });

  it('keeps budgets private to their owner', async () => {
    const { agent: owner } = await logInAs('owner@example.com');
    const { agent: other } = await logInAs('other@example.com');
    const { body } = await owner.post(URL).send(trip).expect(201);

    expect((await other.get(URL).expect(200)).body).toEqual([]);
    await other.get(`${URL}/${body._id}`).expect(404);
    await other.delete(`${URL}/${body._id}`).expect(404);
    expect(await Budget.countDocuments()).toBe(1);

    await owner.delete(`${URL}/${body._id}`).expect(200);
    expect(await Budget.countDocuments()).toBe(0);
  });

  it('answers 404 for an ID that is not valid', async () => {
    const { agent } = await logInAs();
    await agent.get(`${URL}/nope`).expect(404);
    await agent.delete(`${URL}/nope`).expect(404);
  });
});

describe('rates', () => {
  const create = async () => {
    const { agent } = await logInAs();
    const { body } = await agent.post(URL).send(trip).expect(201);
    return { agent, url: `${URL}/${body._id}` };
  };

  it('starts with the rate of the day, and updates it when the budget is opened', async () => {
    const { agent, url } = await create();
    vi.mocked(getRate).mockResolvedValue({ rate: 0.007, updatedAt });

    expect((await agent.get(url).expect(200)).body).toMatchObject({ rate: 0.007, rateSource: 'auto' });
    expect((await Budget.findOne())?.rate).toBe(0.007);
  });

  it('keeps the last rate when there is no new one', async () => {
    const { agent, url } = await create();
    vi.mocked(getRate).mockResolvedValue(null);

    expect((await agent.get(url).expect(200)).body).toMatchObject({
      rate: 0.0065,
      rateUpdatedAt: updatedAt.toISOString(),
    });
  });

  it('keeps a rate set by hand until it is removed', async () => {
    const { agent, url } = await create();
    await agent.patch(url).send({ rate: 0.006 }).expect(200);
    expect((await agent.get(url)).body).toMatchObject({ rate: 0.006, rateSource: 'manual' });

    await agent.patch(url).send({ rate: null }).expect(200);
    expect((await agent.get(url)).body).toMatchObject({ rate: 0.0065, rateSource: 'auto' });
  });

  it.each([0, -1, '2', 1e10])('rejects %j as a rate', async (rate) => {
    const { agent, url } = await create();
    await agent.patch(url).send({ rate }).expect(400);
  });

  it('lets an older budget choose its currencies', async () => {
    const { agent, user } = await logInAs();
    const old = await Budget.create({ userId: user._id, title: 'Old', localCurrency: 'pesos' });

    expect((await agent.get(`${URL}/${old.id}`).expect(200)).body.localCurrency).toBe('pesos');
    const { body } = await agent
      .patch(`${URL}/${old.id}`)
      .send({ localCurrency: 'MXN', homeCurrency: 'USD' })
      .expect(200);
    expect(body).toMatchObject({ localCurrency: 'MXN', homeCurrency: 'USD', rate: 0.0065 });
  });
});

describe('expenses', () => {
  const lunch = { description: 'Lunch', amount: 1500 };

  const create = async () => {
    const { agent } = await logInAs('owner@example.com');
    const { body } = await agent.post(URL).send(trip).expect(201);
    return { agent, url: `${URL}/${body._id}` };
  };

  it('are saved with the rate of the time, and add up in the list', async () => {
    const { agent, url } = await create();
    await agent.post(`${url}/transactions`).send(lunch).expect(201);
    await agent.patch(url).send({ rate: 0.01 }).expect(200);
    const { body } = await agent.post(`${url}/transactions`).send({ ...lunch, amount: 500 }).expect(201);

    expect(body.userId).toBeUndefined();
    expect(body.transactions.map(({ rate }: { rate: number }) => rate)).toEqual([0.0065, 0.01]);

    const [listed] = (await agent.get(URL).expect(200)).body;
    expect(listed.spent).toBe(2000);
    expect(listed).not.toHaveProperty('transactions');
    expect(listed).not.toHaveProperty('userId');
  });

  it.each([
    ['no amount', { amount: undefined }],
    ['text as the amount', { amount: '5' }],
    ['zero', { amount: 0 }],
    ['no description', { description: ' ' }],
  ])('reject %s', async (_, change) => {
    const { agent, url } = await create();
    await agent.post(`${url}/transactions`).send({ ...lunch, ...change }).expect(400);
    expect((await Budget.findOne())?.transactions).toHaveLength(0);
  });

  it('can be deleted', async () => {
    const { agent, url } = await create();
    const { body } = await agent.post(`${url}/transactions`).send(lunch).expect(201);
    const expenseUrl = `${url}/transactions/${body.transactions[0]._id}`;

    expect((await agent.delete(expenseUrl).expect(200)).body.transactions).toEqual([]);
    await agent.delete(expenseUrl).expect(404);
    await agent.delete(`${url}/transactions/nope`).expect(404);
  });

  it('lock the local currency, and follow a new home currency', async () => {
    const { agent, url } = await create();
    await agent.post(`${url}/transactions`).send(lunch).expect(201);
    await agent.patch(url).send({ localCurrency: 'EUR' }).expect(400);

    vi.mocked(getRate).mockResolvedValue({ rate: 0.0061, updatedAt });
    const { body } = await agent.patch(url).send({ homeCurrency: 'EUR' }).expect(200);
    expect(body.transactions[0].rate).toBe(0.0061);
  });

  it('are private to the owner of the budget', async () => {
    const { agent, url } = await create();
    const { body } = await agent.post(`${url}/transactions`).send(lunch).expect(201);
    const { agent: other } = await logInAs('other@example.com');

    await other.post(`${url}/transactions`).send(lunch).expect(404);
    await other.delete(`${url}/transactions/${body.transactions[0]._id}`).expect(404);
    await other.patch(url).send({ rate: 5 }).expect(404);
    expect((await Budget.findOne())?.transactions).toHaveLength(1);
  });
});
