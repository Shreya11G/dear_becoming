// Global callback registered by AuthContext to log out on 401 Unauthorized
let unauthorizedHandler: (() => void) | null = null;

export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  unauthorizedHandler = handler;
};

// Empty string in local dev uses Vite's /api proxy; set VITE_API_URL in prod if hosted separately
const API_BASE = import.meta.env.VITE_API_URL || '';

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  skipUnauthorizedRedirect?: boolean;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { method = 'GET', body, signal, skipUnauthorizedRedirect = false } = options;

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    credentials: 'include', // Always send HTTP-only JWT cookie
    headers: {
      'Content-Type': 'application/json',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Unexpected server response. Please verify the backend API is running.');
  }

  const data = (await response.json()) as T & { success?: boolean; message?: string };

  if (response.status === 401 && !skipUnauthorizedRedirect && unauthorizedHandler) {
    unauthorizedHandler();
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}
