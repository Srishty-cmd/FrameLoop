/**
 * Centralized API client for the admin app. Uses the ADMIN session cookies (separate from the customer app's).
 * Unwraps { success, data }, throws ApiError, and silently refreshes an expired access token once.
 */
export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
}

const NO_REFRESH = ['/admin/auth/login', '/admin/auth/refresh', '/admin/auth/logout'];
let refreshing: Promise<boolean> | null = null;

async function send(path: string, { method = 'GET', body }: RequestOptions): Promise<Response> {
  try {
    return await fetch(`${API_URL}${path}`, {
      method,
      credentials: 'include',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      'Cannot reach the FrameLoop API. Is the backend running?',
    );
  }
}

function refreshSession(): Promise<boolean> {
  refreshing ??= send('/admin/auth/refresh', { method: 'POST' })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let res = await send(path, options);
  if (res.status === 401 && !NO_REFRESH.includes(path) && (await refreshSession())) {
    res = await send(path, options);
  }
  let json: { success?: boolean; data?: T; error?: { code: string; message: string } } | null =
    null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok || !json?.success) {
    throw new ApiError(
      res.status,
      json?.error?.code ?? 'UNKNOWN_ERROR',
      json?.error?.message ?? 'Something went wrong',
    );
  }
  return json.data as T;
}
