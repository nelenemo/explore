import { validateAuthForm as validateForm } from '../src/utils/validateAuthForm';

describe('validateForm', () => {
  it('accepts valid sign-in details', () => {
    expect(validateForm('signIn', '', 'asha@example.com', 'anything')).toBeNull();
  });

  it('does not require a name or a long password to sign in', () => {
    expect(validateForm('signIn', '', 'asha@example.com', 'x')).toBeNull();
  });

  it('requires a password to sign in', () => {
    expect(validateForm('signIn', '', 'asha@example.com', '')).toMatch(/password/i);
  });

  it.each(['', 'nope', 'a@b', 'a b@c.co'])('rejects the email %p', (email) => {
    expect(validateForm('signIn', '', email, 'sup3rsecret')).toMatch(/email/i);
  });

  it('accepts valid registration details', () => {
    expect(validateForm('signUp', 'Asha', 'asha@example.com', 'sup3rsecret')).toBeNull();
  });

  it('requires a sensible name and an 8+ character password to register', () => {
    expect(validateForm('signUp', 'A', 'asha@example.com', 'sup3rsecret')).toMatch(/name/i);
    expect(validateForm('signUp', '  ', 'asha@example.com', 'sup3rsecret')).toMatch(/name/i);
    expect(validateForm('signUp', 'Asha', 'asha@example.com', 'short')).toMatch(/8 characters/);
  });
});
