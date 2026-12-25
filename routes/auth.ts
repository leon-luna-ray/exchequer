import express, { type CookieOptions } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { SECRET_KEY } from '../env.ts';
import User from '../models/User.ts';
import authMiddleware from '../middleware/authMiddleware.ts';
import { loginLimiter, registerLimiter } from '../middleware/rateLimits.ts';

const router = express.Router();

const HASH_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores anything past this
const MAX_EMAIL_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', HASH_ROUNDS);

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
};

// Objects must never reach a query, where they would act as MongoDB operators.
const isString = (value: unknown): value is string => typeof value === 'string';

const getRegistrationError = ({
  email,
  password,
  confirmPassword,
}: Record<string, unknown>): string | null => {
  if (!isString(email) || !isString(password)) {
    return 'Email and password are required';
  }
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return 'Please enter a valid email';
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    return 'Password is too long';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }
  return null;
};

router.post('/register', registerLimiter, async (req, res) => {
  try {
    const body = req.body ?? {};
    const validationError = getRegistrationError(body);

    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const { email, password } = body;
    const hashedPassword = await bcrypt.hash(password, HASH_ROUNDS);
    const user = new User({ email, password: hashedPassword });

    await user.save();
    res.json({ message: 'User registered successfully' });
  } catch (error) {
    // Logged without the full error, which can include the email address.
    const { name, code } = error as { name?: string; code?: unknown };
    console.error('Registration error:', name, code ?? '');
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    if (!isString(email) || !isString(password)) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    const isPasswordValid = await bcrypt.compare(
      password,
      user?.password ?? DUMMY_HASH
    );

    if (!user || !isPasswordValid) {
      return res.status(401).json({ error: 'Authentication failed' });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      SECRET_KEY,
      { algorithm: 'HS256', expiresIn: '1h' }
    );

    res.cookie('authToken', token, {
      ...cookieOptions,
      maxAge: 3600000, // 1 hour, same as the token
    });

    res.json({ user: { id: user._id, email: user.email } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('authToken', cookieOptions);
  res.json({ message: 'Logged out' });
});

router.get('/me', authMiddleware, (req, res) => {
  const { userId, email } = req.userData;
  res.json({ user: { id: userId, email } });
});

export default router;
