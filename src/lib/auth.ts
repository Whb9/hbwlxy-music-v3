// Client-side auth — replaces server-side cookie/session logic
// In static export mode, auth is purely client-side via localStorage

const AUTH_KEY = 'hbwlxy_admin_auth';

// Admin password is read from NEXT_PUBLIC_* env var at build time.
// To change: edit .env.local and set NEXT_PUBLIC_ADMIN_PASSWORD=xxx, then rebuild.
// The .env.local file is gitignored and never committed.
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'hbwlxy123';

export function checkPassword(password: string): boolean {
  return password === ADMIN_PASSWORD;
}

export function isLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(AUTH_KEY) === '1';
  } catch {
    return false;
  }
}

export function login(password: string): boolean {
  if (!checkPassword(password)) return false;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(AUTH_KEY, '1');
    } catch {
      // ignore
    }
  }
  return true;
}

export function logout(): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch {
      // ignore
    }
  }
}

// Keep old export names for backward compat
export function verifySession(): boolean {
  return isLoggedIn();
}

export { ADMIN_PASSWORD };
