import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../app.ts';
import Budget from '../models/Budget.ts';
import { logInAs } from './helpers.ts';

const URL = '/api/v1/budget';
const trip = { title: 'Tokyo', description: 'Spring', amount: 2500.5, localCurrency: 'JPY' };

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
