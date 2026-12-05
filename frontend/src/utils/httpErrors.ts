/**
 * A readable message for a failed HTTP call when the server did not send one of its own
 * (for example nginx answering 502 with an HTML page while the API is restarting).
 */
export function fallbackMessage(status: number): string {
  if (status === 502 || status === 503 || status === 504) {
    return 'The service is temporarily unavailable. Please try again in a moment.';
  }
  if (status === 429) return 'Too many requests. Please wait a moment and try again.';
  if (status >= 500) return 'The server had a problem. Please try again.';
  return `Request failed (${status})`;
}
