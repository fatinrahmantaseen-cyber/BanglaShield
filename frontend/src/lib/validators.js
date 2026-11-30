/**
 * Client-side input validation helpers.
 */

export function isValidUrl(input) {
  if (!input || typeof input !== 'string') {
    return false;
  }

  const trimmed = input.trim();
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
