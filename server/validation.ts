import { DESTINATION_IDS } from './config';

export type Validated<T> = { ok: true; value: T } | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ok = <T>(value: T): Validated<T> => ({ ok: true, value });
const fail = <T>(error: string): Validated<T> => ({ ok: false, error });

export function validateName(input: unknown): Validated<string> {
  if (typeof input !== 'string') return fail('Name is required.');
  const name = input.trim();
  if (name.length < 2 || name.length > 50) return fail('Name must be 2-50 characters.');
  return ok(name);
}

export function validateEmail(input: unknown): Validated<string> {
  if (typeof input !== 'string') return fail('Email is required.');
  const email = input.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return fail('Enter a valid email address.');
  return ok(email);
}

export function validatePassword(input: unknown): Validated<string> {
  if (typeof input !== 'string' || input.length === 0) return fail('Password is required.');
  if (input.length < 8) return fail('Password must be at least 8 characters.');
  // bcrypt only uses the first 72 bytes, so longer passwords would be silently truncated.
  if (Buffer.byteLength(input, 'utf8') > 72) return fail('Password must be at most 72 bytes.');
  return ok(input);
}

export function validateRating(input: unknown): Validated<number> {
  if (typeof input !== 'number' || !Number.isInteger(input) || input < 1 || input > 5) {
    return fail('Rating must be a whole number from 1 to 5.');
  }
  return ok(input);
}

export function validateCommentText(input: unknown): Validated<string> {
  if (typeof input !== 'string') return fail('Comment text is required.');
  const text = input.trim();
  if (text.length === 0) return fail('Comment cannot be empty.');
  if (text.length > 500) return fail('Comment must be at most 500 characters.');
  return ok(text);
}

export function validateDestinationId(input: unknown): Validated<string> {
  if (typeof input === 'string' && (DESTINATION_IDS as readonly string[]).includes(input)) {
    return ok(input);
  }
  return fail('Unknown destination.');
}
