import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: './tests/globalSetup.ts',
    setupFiles: './tests/setup.ts',
    // These take priority over .env, so a real database or key is never used.
    // Nothing connects to this address: setup.ts uses the in-memory database.
    env: {
      MONGODB_URI: 'mongodb://127.0.0.1:1/unused',
      SECRET_KEY: 'test-only-secret',
      FLY_APP_NAME: '',
    },
  },
});
