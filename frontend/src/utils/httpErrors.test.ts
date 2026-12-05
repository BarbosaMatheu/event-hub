import { describe, expect, it } from 'vitest';
import { fallbackMessage } from './httpErrors';

describe('fallbackMessage', () => {
  it('explains gateway errors as a temporary outage', () => {
    for (const status of [502, 503, 504]) {
      expect(fallbackMessage(status)).toContain('temporarily unavailable');
    }
  });

  it('explains rate limiting', () => {
    expect(fallbackMessage(429)).toContain('Too many requests');
  });

  it('does not expose internals for other server errors', () => {
    expect(fallbackMessage(500)).toBe('The server had a problem. Please try again.');
  });

  it('keeps the status code for unexpected client errors', () => {
    expect(fallbackMessage(418)).toBe('Request failed (418)');
  });
});
