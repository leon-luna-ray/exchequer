import bcrypt from 'bcryptjs';
import request from 'supertest';
import app from '../app.ts';
import User from '../models/User.ts';

export const PASSWORD = 'correct-password';

// Saved directly, because the signup route is rate limited
export const createUser = async (email = 'ray@example.com') =>
  User.create({ email, password: await bcrypt.hash(PASSWORD, 4) });

// A client that keeps the login cookie between requests, as a browser does
export const logInAs = async (email?: string) => {
  const user = await createUser(email);
  const agent = request.agent(app);
  await agent.post('/api/v1/auth/login').send({ email: user.email, password: PASSWORD }).expect(200);
  return { agent, user };
};
