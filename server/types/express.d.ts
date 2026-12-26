export {};

declare global {
  namespace Express {
    interface Request {
      /** Set by authMiddleware, so only available on routes that use it. */
      userData: { userId: string; email: string };
    }
  }
}
