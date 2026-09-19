import type { Express } from 'express';

import { createApp } from './app';
import type { ServerConfig } from './config';
import { Store } from './store';

export const TEST_SECRET = 'test-secret-test-secret-test-secret-123456';

export function testConfig(overrides: Partial<ServerConfig> = {}): ServerConfig {
  return {
    host: '127.0.0.1',
    port: 0,
    jwtSecret: TEST_SECRET,
    jwtExpiresIn: '1h',
    corsOrigins: ['http://localhost:2025'],
    dataFile: null,
    rateLimit: false,
    bcryptRounds: 4, // fast hashing for tests only
    ...overrides,
  };
}

export function makeApp(overrides: Partial<ServerConfig> = {}): {
  app: Express;
  store: Store;
  config: ServerConfig;
} {
  const config = testConfig(overrides);
  const store = new Store(config.dataFile);
  return { app: createApp(config, store), store, config };
}
