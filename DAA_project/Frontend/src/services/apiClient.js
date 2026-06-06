import env from '../config/env';

export class ApiError extends Error {
  constructor(message, { status, code, details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const buildUrl = (path) => {
  const base = env.apiBaseUrl.replace(/\/$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return base ? `${base}${normalized}` : normalized;
};

/**
 * Shared fetch wrapper — ready for JWT auth and future backend routes.
 */
export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, token, signal } = options;

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(buildUrl(path), {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Network error. Check your connection and try again.', {
      code: 'NETWORK_ERROR',
    });
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else if (!response.ok) {
    throw new ApiError(response.statusText || 'Request failed', {
      status: response.status,
    });
  }

  if (!response.ok) {
    throw new ApiError(data?.error || data?.message || 'Request failed', {
      status: response.status,
      details: data,
    });
  }

  return data;
}

export default apiRequest;
