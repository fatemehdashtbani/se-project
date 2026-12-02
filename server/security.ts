import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';

export type UserRole = 'user' | 'mentor' | 'admin';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-inmemory-secret-change-in-prod';
export const ACCESS_TOKEN_TTL_MINUTES = Number(process.env.ACCESS_TOKEN_TTL_MINUTES || 15);
export const REFRESH_TOKEN_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 7);
export const PASSWORD_RESET_TTL_MINUTES = Number(process.env.PASSWORD_RESET_TTL_MINUTES || 30);
export const PASSWORD_RESET_RESEND_SECONDS = Number(process.env.PASSWORD_RESET_RESEND_SECONDS || 60);
export const REMEMBER_COOKIE = 'remember_session';

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  exp: number;
  iat: number;
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function createAccessToken(userId: string, role: UserRole): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: userId,
      role,
      iat: now,
      exp: now + ACCESS_TOKEN_TTL_MINUTES * 60,
    }),
  );
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${signature}`;
}

export type VerifyTokenResult =
  | { ok: true; payload: AccessTokenPayload }
  | { ok: false; reason: 'expired' | 'invalid' };

export function verifyAccessToken(token: string): VerifyTokenResult {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, reason: 'invalid' };
  }
  const [header, payloadB64, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payloadB64}`)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { ok: false, reason: 'invalid' };
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(payloadB64)) as Partial<AccessTokenPayload>;
    if (!parsed.sub || !parsed.role || typeof parsed.exp !== 'number') {
      return { ok: false, reason: 'invalid' };
    }
    const now = Math.floor(Date.now() / 1000);
    if (parsed.exp <= now) {
      return { ok: false, reason: 'expired' };
    }
    return {
      ok: true,
      payload: {
        sub: parsed.sub,
        role: parsed.role,
        iat: parsed.iat ?? now,
        exp: parsed.exp,
      },
    };
  } catch {
    return { ok: false, reason: 'invalid' };
  }
}

function isHttpsRequest(req: Request): boolean {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  return req.secure || req.get('x-forwarded-proto') === 'https';
}

export function setSessionCookie(
  req: Request,
  res: Response,
  name: string,
  value: string,
  maxAgeSeconds?: number,
): void {
  const secure = isHttpsRequest(req);
  res.cookie(name, value, {
    httpOnly: true,
    path: '/',
    sameSite: secure ? 'none' : 'lax',
    secure,
    ...(maxAgeSeconds !== undefined ? { maxAge: maxAgeSeconds * 1000 } : {}),
  });
}

export function setTokenCookies(
  req: Request,
  res: Response,
  accessToken: string,
  refreshToken: string,
  persistent: boolean,
): void {
  const accessMaxAge = persistent ? ACCESS_TOKEN_TTL_MINUTES * 60 : undefined;
  const refreshMaxAge = persistent ? REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 : undefined;

  setSessionCookie(req, res, 'access_token', accessToken, accessMaxAge);
  setSessionCookie(req, res, 'refresh_token', refreshToken, refreshMaxAge);
  if (persistent) {
    setSessionCookie(req, res, REMEMBER_COOKIE, '1', refreshMaxAge);
  } else {
    setSessionCookie(req, res, REMEMBER_COOKIE, '', 0);
  }
}

export function clearTokenCookies(req: Request, res: Response): void {
  setSessionCookie(req, res, 'access_token', '', 0);
  setSessionCookie(req, res, 'refresh_token', '', 0);
  setSessionCookie(req, res, REMEMBER_COOKIE, '', 0);
}
