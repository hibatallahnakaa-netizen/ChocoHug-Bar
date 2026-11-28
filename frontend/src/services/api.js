const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

export async function request(path, options = {}) {
  const { headers, ...rest } = options;
  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...rest,
      headers: { 'Content-Type': 'application/json', ...headers }
    });
  } catch {
    throw new ApiError(
      'We could not reach the kitchen. Please check your connection and try again.',
      'NETWORK_ERROR'
    );
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new ApiError('The kitchen sent an unexpected response. Please try again.', 'BAD_RESPONSE', response.status);
  }

  if (!response.ok || body.success === false) {
    throw new ApiError(
      body.message || 'Something went wrong. Please try again.',
      body.code,
      response.status
    );
  }

  return body.data;
}
