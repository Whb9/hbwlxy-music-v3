// src/lib/auth.ts
import crypto from 'crypto';
import type { IncomingMessage } from 'http';
import cookie from 'cookie';

const SESSION_COOKIE = 'hbwlxy_session';
const SECRET = process.env.SESSION_SECRET || 'hbwlxy_default_secret';

export function hashPassword(password: string): string {
  return crypto
    .createHmac('sha256', SECRET)
    .update(password)
    .digest('hex');
}

export function createSessionToken(password: string): string {
  return hashPassword(password);
}

export function verifySession(req: IncomingMessage): boolean {
  const cookieHeader = req.headers.cookie || '';
  const cookies = cookie.parse(cookieHeader);
  const sessionToken = cookies[SESSION_COOKIE];
  if (!sessionToken) return false;

  const adminPassword = process.env.ADMIN_PASSWORD || 'hbwlxy123';
  const expectedToken = createSessionToken(adminPassword);
  return sessionToken === expectedToken;
}

export function getSessionCookie(password: string): string {
  const token = createSessionToken(password);
  return cookie.serialize(SESSION_COOKIE, token, {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
  });
}

export function clearSessionCookie(): string {
  return cookie.serialize(SESSION_COOKIE, '', {
    httpOnly: true,
    path: '/',
    maxAge: 0,
  });
}
