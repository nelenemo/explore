import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { api, ApiError, type AuthResponse, type AuthUser } from '../services/api';
import { clearToken, loadToken, saveToken } from '../services/tokenStorage';

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

export interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  /** The JWT for the signed-in user, for authenticated API calls. */
  token: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface Session {
  user: AuthUser | null;
  token: string | null;
}

const SIGNED_OUT: Session = { user: null, token: null };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [session, setSession] = useState<Session>(SIGNED_OUT);

  // Restore a saved session on start by asking the server whether the token is still valid.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = await loadToken();
      if (!token) {
        if (!cancelled) setStatus('signedOut');
        return;
      }
      try {
        const { user } = await api.me(token);
        if (cancelled) return;
        setSession({ user, token });
        setStatus('signedIn');
      } catch (error) {
        // An invalid/expired token is discarded. If the server is merely unreachable we keep
        // the token so the user is signed in again next time it is.
        if (error instanceof ApiError && error.status === 401) await clearToken();
        if (!cancelled) setStatus('signedOut');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const startSession = useCallback(async ({ token, user }: AuthResponse) => {
    await saveToken(token);
    setSession({ user, token });
    setStatus('signedIn');
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => startSession(await api.login({ email, password })),
    [startSession],
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string) =>
      startSession(await api.register({ name, email, password })),
    [startSession],
  );

  const signOut = useCallback(async () => {
    setSession(SIGNED_OUT);
    setStatus('signedOut');
    await clearToken();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user: session.user, token: session.token, signIn, signUp, signOut }),
    [status, session, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
