import type { ApiErrorBody } from './types';

export class ApiError extends Error {
  readonly status: number;
  readonly details: string[];

  constructor(message: string, status: number, details: string[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}

interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
}

/**
 * Browser-side API helper. Requests go to the same-origin `/api/*` rewrite
 * configured in next.config.ts, so the httpOnly auth cookie is sent and stored
 * on the web origin.
 */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const headers = new Headers();
  const init: RequestInit = {
    method: options.method ?? 'GET',
    credentials: 'include',
    cache: 'no-store',
    headers,
  };

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
    init.body = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(path, init);
  } catch {
    throw new ApiError(
      'Unable to reach the FlowForge API. Please check that the server is running and try again.',
      0,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let data: unknown = null;
  if (text.length > 0) {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const errorBody = (data ?? {}) as Partial<ApiErrorBody>;
    const rawMessage = errorBody.message;
    const details = Array.isArray(rawMessage)
      ? rawMessage.map(String)
      : typeof rawMessage === 'string'
        ? [rawMessage]
        : [];
    const message = details[0] ?? `Request failed with status ${response.status}`;

    if (
      response.status === 401 &&
      !path.startsWith('/api/auth/') &&
      typeof window !== 'undefined'
    ) {
      // Session expired mid-action: redirect to login to establish a new session.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/login');
    }

    throw new ApiError(message, response.status, details);
  }

  return data as T;
}
