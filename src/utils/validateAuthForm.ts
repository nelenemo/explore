export type AuthMode = 'signIn' | 'signUp';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Mirrors the server's rules so people get instant feedback; the server still validates. */
export function validateAuthForm(
  mode: AuthMode,
  name: string,
  email: string,
  password: string,
): string | null {
  if (mode === 'signUp' && (name.trim().length < 2 || name.trim().length > 50)) {
    return 'Enter your name (2-50 characters).';
  }
  if (!EMAIL_PATTERN.test(email.trim())) return 'Enter a valid email address.';
  if (mode === 'signUp' && password.length < 8) return 'Password must be at least 8 characters.';
  if (password.length === 0) return 'Enter your password.';
  return null;
}
