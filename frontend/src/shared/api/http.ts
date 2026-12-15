import type { LoginResponse, ProblemDetails } from '@/shared/types/api';

export class ApiError extends Error {
  status: number;
  code: string;
  messageCode?: string;
  detail: string;
  errors?: Record<string, string[]>;
  traceId?: string;

  constructor(status: number, problem?: ProblemDetails, fallbackMessage?: string) {
    const detail = problem?.detail || fallbackMessage || `HTTP_${status}`;
    super(detail);
    this.status = status;
    this.code = problem?.code || `HTTP_${status}`;
    this.messageCode = problem?.messageCode;
    this.detail = detail;
    this.errors = problem?.errors;
    this.traceId = problem?.traceId;
  }
}

let inMemoryAccessToken: string | null = null;
let onUnauthorizedCallback: (() => void) | null = null;
let refreshPromise: Promise<LoginResponse | null> | null = null;

export function setAccessToken(token: string | null) {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setOnUnauthorized(cb: () => void) {
  onUnauthorizedCallback = cb;
}

async function parseError(res: Response): Promise<ApiError> {
  try {
    const data = (await res.json()) as ProblemDetails;
    return new ApiError(res.status, data);
  } catch {
    return new ApiError(res.status, undefined, res.statusText);
  }
}

export async function tryRefreshSession(): Promise<LoginResponse | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch('/api/v1/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) {
        inMemoryAccessToken = null;
        return null;
      }
      const data = (await res.json()) as LoginResponse;
      inMemoryAccessToken = data.accessToken;
      return data;
    } catch {
      inMemoryAccessToken = null;
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export interface RequestOptions {
  method?: string;
  body?: unknown;
  ifMatch?: string;
  headers?: Record<string, string>;
  skipAuthRefresh?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, ifMatch, headers = {}, skipAuthRefresh = false } = options;

  const doFetch = async (token: string | null): Promise<Response> => {
    const reqHeaders: Record<string, string> = { ...headers };
    if (token) {
      reqHeaders['Authorization'] = `Bearer ${token}`;
    }
    if (ifMatch) {
      reqHeaders['If-Match'] = `"${ifMatch}"`;
    }
    let fetchBody: BodyInit | undefined;
    if (body instanceof FormData) {
      fetchBody = body;
    } else if (body !== undefined) {
      reqHeaders['Content-Type'] = 'application/json';
      fetchBody = JSON.stringify(body);
    }

    return fetch(`/api/v1${path}`, {
      method,
      headers: reqHeaders,
      body: fetchBody,
      credentials: 'include',
    });
  };

  let res = await doFetch(inMemoryAccessToken);

  if (res.status === 401 && !skipAuthRefresh && !path.startsWith('/auth/login') && !path.startsWith('/auth/refresh')) {
    const refreshed = await tryRefreshSession();
    if (refreshed?.accessToken) {
      res = await doFetch(refreshed.accessToken);
    } else {
      onUnauthorizedCallback?.();
      throw await parseError(res);
    }
  }

  if (!res.ok) {
    throw await parseError(res);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return (await res.json()) as T;
  }
  return (await res.text()) as unknown as T;
}

export async function apiDownload(path: string, fallbackFilename: string): Promise<void> {
  const headers: Record<string, string> = {};
  if (inMemoryAccessToken) {
    headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
  }
  const res = await fetch(`/api/v1${path}`, { headers, credentials: 'include' });
  if (!res.ok) {
    throw await parseError(res);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fallbackFilename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
