import type { Request } from 'express';
import { rateLimit, ipKeyGenerator, type Options } from 'express-rate-limit';

// On Fly every request arrives through its proxy, which sets this header itself.
// Elsewhere the header could be forged, so it is ignored.
const keyGenerator = (req: Request) => {
  const flyIp = process.env.FLY_APP_NAME && req.get('Fly-Client-IP');
  return ipKeyGenerator(flyIp || req.ip || '');
};

const createLimiter = (options: Partial<Options>) =>
  rateLimit({
    keyGenerator,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many attempts, please try again later' },
    ...options,
  });

const MINUTE = 60 * 1000;

// Only failed logins count towards the limit.
export const loginLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 10,
  skipSuccessfulRequests: true,
});

// Form mistakes (400) don't count. Everything else does, including emails that
// are already taken, so the limit also slows down checking who has an account.
export const registerLimiter = createLimiter({
  windowMs: 60 * MINUTE,
  limit: 5,
  skipFailedRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 400,
});

export const writeLimiter = createLimiter({
  windowMs: MINUTE,
  limit: 60,
});
