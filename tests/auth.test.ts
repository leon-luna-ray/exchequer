import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import app from '../app.ts';
import User from '../models/User.ts';
import { createUser, logInAs, PASSWORD } from './helpers.ts';

const signUp = (body: object) => request(app).post('/api/v1/auth/register').send(body);
const logIn = (body: object) => request(app).post('/api/v1/auth/login').send(body);

describe('signup', () => {
  const valid = { email: 'new@example.com', password: PASSWORD, confirmPassword: PASSWORD };

  it('creates an account that can log in, without storing the plain password', async () => {
    await signUp(valid).expect(200);

    const user = await User.findOne({ email: valid.email });
    expect(user?.password).not.toContain(PASSWORD);
    await logIn({ email: valid.email, password: PASSWORD }).expect(200);
  });

  it.each([
    ['a missing email', { email: undefined }, 'Email and password are required'],
    ['an object as the email', { email: { $ne: null } }, 'Email and password are required'],
    ['an invalid email', { email: 'nope' }, 'Please enter a valid email'],
    ['a short password', { password: 'short' }, 'Password must be at least 8 characters'],
    ['a password bcrypt would cut off', { password: 'é'.repeat(40) }, 'Password is too long'],
    ['passwords that differ', { confirmPassword: 'something-else' }, 'Passwords do not match'],
  ])('rejects %s', async (_, change, error) => {
    const response = await signUp({ ...valid, ...change }).expect(400);

    expect(response.body).toEqual({ error });
    expect(await User.countDocuments()).toBe(0);
  });

  it('does not create a second account with the same email', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await createUser(valid.email);

    const response = await signUp(valid);

    expect(response.ok).toBe(false);
    expect(await User.countDocuments()).toBe(1);
  });
});

describe('login', () => {
  it('returns the user and sets a cookie that scripts cannot read', async () => {
    const user = await createUser();

    const response = await logIn({ email: user.email, password: PASSWORD }).expect(200);

    expect(response.body).toEqual({ user: { id: user.id, email: user.email } });
    expect(response.headers['set-cookie'][0]).toMatch(/^authToken=.+HttpOnly.*SameSite=Strict/);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const user = await createUser();

    const wrongPassword = await logIn({ email: user.email, password: 'wrong-password' }).expect(401);
    const unknownEmail = await logIn({ email: 'who@example.com', password: PASSWORD }).expect(401);

    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  it('rejects objects, which MongoDB would treat as operators', async () => {
    await createUser();
    await logIn({ email: { $ne: null }, password: PASSWORD }).expect(400);
  });
});

describe('session', () => {
  it('knows who is logged in until they log out', async () => {
    const { agent, user } = await logInAs();

    const response = await agent.get('/api/v1/auth/me').expect(200);
    expect(response.body).toEqual({ user: { id: user.id, email: user.email } });

    await agent.post('/api/v1/auth/logout').expect(200);
    await agent.get('/api/v1/auth/me').expect(401);
  });

  it.each([
    ['signed with another key', () => jwt.sign({ userId: '1' }, 'another-key')],
    ['that has expired', () => jwt.sign({ userId: '1' }, process.env.SECRET_KEY!, { expiresIn: -1 })],
    ['that is unsigned', () => jwt.sign({ userId: '1' }, '', { algorithm: 'none' })],
  ])('rejects a token %s', async (_, createToken) => {
    await request(app).get('/api/v1/auth/me').set('Cookie', `authToken=${createToken()}`).expect(401);
  });
});
