import { MongoMemoryServer } from 'mongodb-memory-server-core';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  export interface ProvidedContext {
    mongoUri: string;
  }
}

// One temporary database server for the whole run. The first run downloads it,
// in the same major version as docker-compose.yml.
export default async (project: TestProject) => {
  const server = await MongoMemoryServer.create({ binary: { version: '7.0.24' } });
  project.provide('mongoUri', server.getUri());

  return async () => {
    await server.stop();
  };
};
