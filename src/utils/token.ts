// Reads the expiry ("exp", in seconds) from a JWT without verifying it — only used to log out on time.
export function tokenExpiry(token: string | null): number | null {
  if (!token) return null;
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const json = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof json.exp === 'number' ? json.exp * 1000 : null;
  } catch {
    return null; // not a JWT: let the server decide (401/403)
  }
}

export function isTokenExpired(token: string | null, now: number = Date.now()): boolean {
  const exp = tokenExpiry(token);
  return exp !== null && exp <= now;
}
