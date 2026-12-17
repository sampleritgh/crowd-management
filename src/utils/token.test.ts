import { describe, expect, it } from 'vitest';
import { isTokenExpired, tokenExpiry } from './token';

const jwt = (payload: object) => `x.${btoa(JSON.stringify(payload))}.y`;

describe('token expiry', () => {
  it('reads exp from a JWT', () => {
    expect(tokenExpiry(jwt({ exp: 1000 }))).toBe(1_000_000);
  });

  it('knows when a token has expired', () => {
    expect(isTokenExpired(jwt({ exp: 1000 }), 2_000_000)).toBe(true);
    expect(isTokenExpired(jwt({ exp: 3000 }), 2_000_000)).toBe(false);
  });

  it('does not guess for tokens without exp or non-JWT tokens', () => {
    expect(isTokenExpired(jwt({ sub: 'a' }))).toBe(false);
    expect(isTokenExpired('plain-token')).toBe(false);
    expect(isTokenExpired(null)).toBe(false);
  });
});
