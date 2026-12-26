import request from 'supertest';
import { expect, it } from 'vitest';
import app from '../app.ts';
import { createUser, PASSWORD } from './helpers.ts';

// In its own file, because the limits last as long as the app does

it('blocks logins after ten failures', async () => {
  const user = await createUser();
  const logIn = (password: string) =>
    request(app).post('/api/v1/auth/login').send({ email: user.email, password });

  await logIn(PASSWORD).expect(200); // doesn't count
  for (let attempt = 0; attempt < 10; attempt += 1) {
    await logIn('wrong-password').expect(401);
  }

  const response = await logIn(PASSWORD).expect(429);
  expect(response.body).toEqual({ error: 'Too many attempts, please try again later' });
});
