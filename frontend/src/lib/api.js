/**
 * BanglaShield Backend API Client
 *
 * Uses the browser Fetch API to communicate with the FastAPI backend.
 */

const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:8000';

export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, '');

export class BackendConnectionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BackendConnectionError';
  }
}

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

async function postJson(endpointPath, payload, defaultErrorMessage) {
  const endpoint = `${API_BASE_URL}${endpointPath}`;
  let response;

  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new BackendConnectionError(
      `Cannot connect to the BanglaShield backend at ${API_BASE_URL}. ` +
        'If hosted on a free cloud tier (such as Render), the server may take up to a minute to wake up. ' +
        'If running locally, make sure the FastAPI server is started.'
    );
  }

  if (!response.ok) {
    let errorDetail = defaultErrorMessage;

    try {
      const errorJson = await response.json();
      if (typeof errorJson.detail === 'string') {
        errorDetail = errorJson.detail;
      } else if (Array.isArray(errorJson.detail)) {
        errorDetail = errorJson.detail
          .map((item) => item.msg || 'Invalid field')
          .join('; ');
      }
    } catch {
      errorDetail = `Server returned HTTP ${response.status} ${response.statusText}`;
    }

    if (response.status === 422 || response.status === 400) {
      throw new ValidationError(errorDetail);
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

export function scanUrlApi(targetUrl) {
  return postJson(
    '/api/v1/scan-url',
    { url: targetUrl.trim() },
    'URL scan request rejected by server.'
  );
}

export function analyzeMessageApi(rawMessage) {
  return postJson(
    '/api/v1/analyze-message',
    { message: rawMessage.trim() },
    'Message analysis request rejected by server.'
  );
}

export async function checkBackendHealth() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);

  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    if (response.ok) {
      return await response.json();
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}
