/**
 * Base URL of the Explore Nepal API (see /server).
 *
 * - Web and the iOS Simulator reach a server on the same computer through `localhost`.
 * - A physical iPhone cannot, so set EXPO_PUBLIC_API_URL to your computer's address
 *   (and start the server with HOST set accordingly). See the README.
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001').replace(/\/+$/, '');

/** How long to wait for the server before giving up. */
export const API_TIMEOUT_MS = 10_000;
