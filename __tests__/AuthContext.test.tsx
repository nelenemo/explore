import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { AuthProvider } from '../src/context/AuthContext';
import { useAuth } from '../src/hooks/useAuth';
import { api, ApiError } from '../src/services/api';
import * as tokenStorage from '../src/services/tokenStorage';

jest.mock('../src/services/api', () => {
  const actual = jest.requireActual('../src/services/api');
  return {
    ...actual,
    api: { login: jest.fn(), register: jest.fn(), me: jest.fn() },
  };
});
jest.mock('../src/services/tokenStorage', () => ({
  loadToken: jest.fn(),
  saveToken: jest.fn(),
  clearToken: jest.fn(),
}));

const mockedApi = jest.mocked(api);
const mockedStorage = jest.mocked(tokenStorage);

const user = { id: 'u1', name: 'Asha', email: 'asha@example.com' };

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;

async function renderAuth() {
  const hook = await renderHook(() => useAuth(), { wrapper });
  await waitFor(() => expect(hook.result.current.status).not.toBe('loading'));
  return hook;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockedStorage.loadToken.mockResolvedValue(null);
  mockedStorage.saveToken.mockResolvedValue();
  mockedStorage.clearToken.mockResolvedValue();
});

describe('AuthProvider', () => {
  it('starts signed out when there is no saved token', async () => {
    const { result } = await renderAuth();
    expect(result.current.status).toBe('signedOut');
    expect(result.current.user).toBeNull();
    expect(mockedApi.me).not.toHaveBeenCalled();
  });

  it('restores a saved session when the server accepts the token', async () => {
    mockedStorage.loadToken.mockResolvedValue('saved-token');
    mockedApi.me.mockResolvedValue({ user });
    const { result } = await renderAuth();
    expect(mockedApi.me).toHaveBeenCalledWith('saved-token');
    expect(result.current.status).toBe('signedIn');
    expect(result.current.user).toEqual(user);
    expect(result.current.token).toBe('saved-token');
  });

  it('discards a token the server rejects', async () => {
    mockedStorage.loadToken.mockResolvedValue('expired');
    mockedApi.me.mockRejectedValue(new ApiError(401, 'Please sign in to continue.'));
    const { result } = await renderAuth();
    expect(result.current.status).toBe('signedOut');
    expect(mockedStorage.clearToken).toHaveBeenCalled();
  });

  it('keeps the saved token when the server is just unreachable', async () => {
    mockedStorage.loadToken.mockResolvedValue('saved-token');
    mockedApi.me.mockRejectedValue(new ApiError(0, 'Cannot reach the server'));
    const { result } = await renderAuth();
    expect(result.current.status).toBe('signedOut');
    expect(mockedStorage.clearToken).not.toHaveBeenCalled();
  });

  it('signs in, saves the token and exposes the user', async () => {
    mockedApi.login.mockResolvedValue({ token: 'new-token', user });
    const { result } = await renderAuth();
    await act(async () => {
      await result.current.signIn('asha@example.com', 'sup3rsecret');
    });
    expect(mockedApi.login).toHaveBeenCalledWith({ email: 'asha@example.com', password: 'sup3rsecret' });
    expect(mockedStorage.saveToken).toHaveBeenCalledWith('new-token');
    expect(result.current.status).toBe('signedIn');
    expect(result.current.token).toBe('new-token');
  });

  it('stays signed out and rethrows when sign-in fails', async () => {
    mockedApi.login.mockRejectedValue(new ApiError(401, 'Invalid email or password.'));
    const { result } = await renderAuth();
    await act(async () => {
      await expect(result.current.signIn('asha@example.com', 'wrong')).rejects.toThrow(
        'Invalid email or password.',
      );
    });
    expect(result.current.status).toBe('signedOut');
    expect(mockedStorage.saveToken).not.toHaveBeenCalled();
  });

  it('registers a new account and signs in', async () => {
    mockedApi.register.mockResolvedValue({ token: 'reg-token', user });
    const { result } = await renderAuth();
    await act(async () => {
      await result.current.signUp('Asha', 'asha@example.com', 'sup3rsecret');
    });
    expect(mockedApi.register).toHaveBeenCalledWith({
      name: 'Asha',
      email: 'asha@example.com',
      password: 'sup3rsecret',
    });
    expect(result.current.user).toEqual(user);
  });

  it('signs out and clears the stored token', async () => {
    mockedApi.login.mockResolvedValue({ token: 'new-token', user });
    const { result } = await renderAuth();
    await act(async () => {
      await result.current.signIn('asha@example.com', 'sup3rsecret');
    });
    await act(async () => {
      await result.current.signOut();
    });
    expect(result.current.status).toBe('signedOut');
    expect(result.current.token).toBeNull();
    expect(mockedStorage.clearToken).toHaveBeenCalled();
  });
});

describe('useAuth', () => {
  it('throws a helpful error outside the provider', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(renderHook(() => useAuth())).rejects.toThrow('useAuth must be used inside');
    spy.mockRestore();
  });
});
