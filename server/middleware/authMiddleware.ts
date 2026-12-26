import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { SECRET_KEY } from '../env.ts';

const authMiddleware: RequestHandler = (req, res, next) => {
  try {
    const decodedToken = jwt.verify(req.cookies.authToken, SECRET_KEY, {
      algorithms: ['HS256'],
    });

    if (typeof decodedToken === 'string') throw new Error('Unexpected token');

    req.userData = { userId: decodedToken.userId, email: decodedToken.email };

    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
};

export default authMiddleware;
