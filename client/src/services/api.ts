const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const headers: HeadersInit = isFormData
    ? { ...(options.headers || {}) }
    : { 'Content-Type': 'application/json', ...(options.headers || {}) };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!res.ok) {
    let errBody: { error?: string; details?: unknown } = {};
    try {
      errBody = await res.json();
    } catch {
      errBody = { error: res.statusText };
    }
    throw new ApiError(errBody.error || 'Request failed', res.status, errBody.details);
  }

  return res.json() as Promise<T>;
}

export function getApiBase(): string {
  return API_BASE;
}
