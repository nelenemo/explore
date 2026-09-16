import crypto from 'node:crypto';
import path from 'node:path';

/** Destination ids the API accepts. Kept in sync with src/data/destinations.ts by a test. */
export const DESTINATION_IDS = [
  'pokhara',
  'kathmandu',
  'chitwan',
  'mustang',
  'lumbini',
  'nagarkot',
] as const;

export interface ServerConfig {
  host: string;
  port: number;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigins: string[];
  /** JSON file used for persistence; `null` keeps everything in memory (used by tests). */
  dataFile: string | null;
  rateLimit: boolean;
  bcryptRounds: number;
}

const DEFAULT_CORS_ORIGINS = [
  'http://localhost:2025',
  'http://127.0.0.1:2025',
  'http://localhost:8081',
  'http://localhost:19006',
];

/** Reads configuration from environment variables (see .env.example). */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const isProduction = env.NODE_ENV === 'production';

  let jwtSecret = env.JWT_SECRET;
  if (jwtSecret !== undefined && jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long.');
  }
  if (!jwtSecret) {
    if (isProduction) {
      throw new Error('JWT_SECRET is required when NODE_ENV=production.');
    }
    // Development convenience: a random secret per start. Existing tokens stop working on restart.
    jwtSecret = crypto.randomBytes(48).toString('hex');
    console.warn(
      '[server] JWT_SECRET is not set - using a random secret. Everyone is signed out whenever the server restarts.',
    );
  }

  return {
    // Loopback only by default, so the API is not exposed to Wi-Fi or VPN users.
    host: env.HOST ?? '127.0.0.1',
    port: Number(env.PORT ?? 3001),
    jwtSecret,
    jwtExpiresIn: env.JWT_EXPIRES_IN ?? '7d',
    corsOrigins: env.CORS_ORIGINS
      ? env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
      : DEFAULT_CORS_ORIGINS,
    dataFile: env.DATA_FILE ?? path.join(__dirname, 'data', 'db.json'),
    rateLimit: true,
    bcryptRounds: 10,
  };
}
