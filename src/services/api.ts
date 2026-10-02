import { API_TIMEOUT_MS, API_URL } from '../config/api';

export class ApiError extends Error {
  /** HTTP status, or 0 when the server could not be reached at all. */
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface RatingSummary {
  average: number;
  count: number;
}

export interface MyRating extends RatingSummary {
  /** The signed-in user's own rating, or null. */
  mine: number | null;
}

export interface ApiComment {
  id: string;
  destinationId: string;
  text: string;
  createdAt: string;
  author: { id: string; name: string };
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  token?: string | null;
  body?: unknown;
}

const UNREACHABLE =
  'Cannot reach the Explore Nepal server. Start it with "npm run server" and try again.';

async function request<T>(path: string, { method = 'GET', token, body }: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(0, UNREACHABLE);
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 204) return undefined as T;

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // Non-JSON body; handled below.
  }

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
        ? payload.error
        : `Request failed (${response.status}).`;
    throw new ApiError(response.status, message);
  }
  return payload as T;
}

export const api = {
  register: (input: { name: string; email: string; password: string }) =>
    request<AuthResponse>('/api/auth/register', { method: 'POST', body: input }),

  login: (input: { email: string; password: string }) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body: input }),

  me: (token: string) => request<{ user: AuthUser }>('/api/auth/me', { token }),

  allRatings: () => request<{ ratings: Record<string, RatingSummary> }>('/api/ratings'),

  rating: (destinationId: string, token?: string | null) =>
    request<MyRating>(`/api/destinations/${encodeURIComponent(destinationId)}/rating`, { token }),

  setRating: (destinationId: string, rating: number, token: string) =>
    request<MyRating>(`/api/destinations/${encodeURIComponent(destinationId)}/rating`, {
      method: 'PUT',
      token,
      body: { rating },
    }),

  comments: (destinationId: string) =>
    request<{ comments: ApiComment[] }>(`/api/destinations/${encodeURIComponent(destinationId)}/comments`),

  addComment: (destinationId: string, text: string, token: string) =>
    request<{ comment: ApiComment }>(`/api/destinations/${encodeURIComponent(destinationId)}/comments`, {
      method: 'POST',
      token,
      body: { text },
    }),

  deleteComment: (commentId: string, token: string) =>
    request<void>(`/api/comments/${encodeURIComponent(commentId)}`, { method: 'DELETE', token }),
};
