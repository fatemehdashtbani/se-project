import crypto from 'node:crypto';
import { Router, type NextFunction, type Request, type Response } from 'express';
import { AppError } from './errors.js';
import {
  clearTokenCookies,
  createAccessToken,
  generateOpaqueToken,
  hashPassword,
  hashToken,
  PASSWORD_RESET_RESEND_SECONDS,
  PASSWORD_RESET_TTL_MINUTES,
  REFRESH_TOKEN_TTL_DAYS,
  REMEMBER_COOKIE,
  setTokenCookies,
  type UserRole,
  verifyAccessToken,
  verifyPassword,
} from './security.js';
import {
  type ApplicationStatus,
  type MentorApplicationRecord,
  type ProgramCategory,
  store,
  type UserRecord,
} from './store.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9]{7,15}$/;
const USERNAME_PATTERN = /^\S{3,50}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

const DUMMY_PASSWORD_HASH = hashPassword('timing-equalizer-not-a-real-account');

interface AuthedRequest extends Request {
  currentUser?: UserRecord;
}

function normalizeEmail(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new AppError(422, 'VALIDATION_ERROR', 'email: invalid email format');
  }
  const email = raw.trim().toLowerCase();
  if (!email || email.length > 320 || !EMAIL_PATTERN.test(email)) {
    throw new AppError(422, 'VALIDATION_ERROR', 'email: invalid email format');
  }
  return email;
}

function normalizePersonName(raw: unknown, field: string): string {
  if (typeof raw !== 'string') {
    throw new AppError(422, 'VALIDATION_ERROR', `${field}: must be a string`);
  }
  const value = raw.trim();
  if (!value || value.length > 100) {
    throw new AppError(422, 'VALIDATION_ERROR', `${field}: name must not be blank`);
  }
  return value;
}

function normalizeUsername(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new AppError(422, 'VALIDATION_ERROR', 'username: must be a string');
  }
  const value = raw.trim();
  if (!USERNAME_PATTERN.test(value)) {
    throw new AppError(422, 'VALIDATION_ERROR', 'username: invalid username');
  }
  return value;
}

function normalizePhoneNumber(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new AppError(422, 'VALIDATION_ERROR', 'phone_number: must be a string');
  }
  const phone = raw.replace(/[\s-]/g, '');
  if (!PHONE_PATTERN.test(phone)) {
    throw new AppError(422, 'VALIDATION_ERROR', 'phone_number: invalid phone number');
  }
  return phone;
}

function normalizeLoginIdentifier(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new AppError(422, 'VALIDATION_ERROR', 'identifier: must be a string');
  }
  const value = raw.trim();
  if (!value || value.length > 320) {
    throw new AppError(422, 'VALIDATION_ERROR', 'identifier: identifier must not be blank');
  }
  return value.includes('@') ? value.toLowerCase() : value.replace(/[\s-]/g, '');
}

function validatePasswordInput(raw: unknown, field: string, minLen = MIN_PASSWORD_LENGTH): string {
  if (typeof raw !== 'string' || raw.length < minLen || raw.length > MAX_PASSWORD_LENGTH) {
    throw new AppError(422, 'VALIDATION_ERROR', `${field}: invalid length`);
  }
  return raw;
}

function validateRequiredText(raw: unknown, field: string, maxLength: number): string {
  if (typeof raw !== 'string') {
    throw new AppError(422, 'VALIDATION_ERROR', `${field}: must be a string`);
  }
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > maxLength) {
    throw new AppError(422, 'VALIDATION_ERROR', `${field}: must not be blank`);
  }
  return trimmed;
}

function validateOptionalText(raw: unknown, maxLength?: number): string | null {
  if (raw === undefined || raw === null) {
    return null;
  }
  if (typeof raw !== 'string') {
    throw new AppError(422, 'VALIDATION_ERROR', 'value must be a string');
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  if (maxLength !== undefined && trimmed.length > maxLength) {
    throw new AppError(422, 'VALIDATION_ERROR', 'text exceeds maximum length');
  }
  return trimmed;
}

function validateIanaTimezone(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new AppError(422, 'VALIDATION_ERROR', 'timezone: invalid timezone');
  }
  const zone = raw.trim();
  if (!zone || zone.length > 64) {
    throw new AppError(422, 'VALIDATION_ERROR', 'timezone: invalid IANA timezone');
  }
  try {
    new Intl.DateTimeFormat(undefined, { timeZone: zone });
    return zone;
  } catch {
    throw new AppError(422, 'VALIDATION_ERROR', 'timezone: Invalid IANA timezone');
  }
}

function displayName(user: UserRecord): string {
  const parts = [user.first_name, user.last_name].filter((p): p is string => Boolean(p));
  if (parts.length > 0) return parts.join(' ');
  if (user.username) return user.username;
  return user.email.split('@', 1)[0];
}

function serializeUser(user: UserRecord) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    timezone: user.timezone,
    username: user.username,
    first_name: user.first_name,
    last_name: user.last_name,
    phone_number: user.phone_number,
    created_at: user.created_at,
  };
}

function serializeMe(user: UserRecord) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    timezone: user.timezone,
    username: user.username,
    first_name: user.first_name,
    last_name: user.last_name,
    phone_number: user.phone_number,
  };
}

function serializeRoutine(r: {
  id: string;
  title: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}) {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    is_active: r.is_active,
    created_at: r.created_at,
    updated_at: r.updated_at,
  };
}

function serializeChecklistItem(item: {
  id: string;
  title: string;
  is_done: boolean;
  created_at: string;
  updated_at: string;
}) {
  return {
    id: item.id,
    title: item.title,
    is_done: item.is_done,
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
}

function serializeNote(note: {
  id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}) {
  return {
    id: note.id,
    title: note.title,
    content: note.content,
    created_at: note.created_at,
    updated_at: note.updated_at,
  };
}

function serializeCalendarEvent(ev: {
  id: string;
  title: string;
  event_date: string;
  event_time: string | null;
  created_at: string;
}) {
  return {
    id: ev.id,
    title: ev.title,
    event_date: ev.event_date,
    event_time: ev.event_time,
    created_at: ev.created_at,
  };
}

function mentorSummary(mentor: UserRecord) {
  const profile = store.mentorProfiles.get(mentor.id);
  return {
    id: mentor.id,
    name: displayName(mentor),
    headline: profile?.headline ?? null,
    bio: profile?.bio ?? null,
  };
}

function serializeApplication(app: MentorApplicationRecord) {
  return {
    id: app.id,
    user_id: app.user_id,
    expertise: app.expertise,
    bio: app.bio,
    documents: app.documents,
    status: app.status,
    created_at: app.created_at,
    updated_at: app.updated_at,
    reviewed_at: app.reviewed_at,
  };
}

function requireAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const token = req.cookies?.access_token as string | undefined;
  if (!token) {
    next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
    return;
  }

  const verified = verifyAccessToken(token);
  if (!verified.ok) {
    if (verified.reason === 'expired') {
      next(new AppError(401, 'TOKEN_EXPIRED', 'Access token has expired'));
    } else {
      next(new AppError(401, 'INVALID_TOKEN', 'Invalid access token'));
    }
    return;
  }

  const user = store.users.get(verified.payload.sub);
  if (!user) {
    next(new AppError(401, 'INVALID_TOKEN', 'User not found'));
    return;
  }

  req.currentUser = user;
  next();
}

function requireRole(role: UserRole) {
  return (req: AuthedRequest, _res: Response, next: NextFunction): void => {
    if (!req.currentUser) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
      return;
    }
    if (req.currentUser.role !== role) {
      next(new AppError(403, 'FORBIDDEN', 'Insufficient permissions'));
      return;
    }
    next();
  };
}

function issueSessionTokens(user: UserRecord): { accessToken: string; refreshToken: string } {
  const accessToken = createAccessToken(user.id, user.role);
  const refreshToken = generateOpaqueToken();
  const expiresAt = Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000;
  const record = {
    id: crypto.randomUUID(),
    user_id: user.id,
    token_hash: hashToken(refreshToken),
    family_id: crypto.randomUUID(),
    expires_at: expiresAt,
    revoked_at: null,
  };
  store.refreshTokens.set(record.token_hash, record);
  return { accessToken, refreshToken };
}

function revokeFamily(familyId: string, nowMs: number): void {
  for (const row of store.refreshTokens.values()) {
    if (row.family_id === familyId && row.revoked_at === null) {
      row.revoked_at = nowMs;
    }
  }
}

function hasActiveGrant(userId: string, mentorId: string): boolean {
  return store.mentorGrants.some(
    (g) => g.user_id === userId && g.mentor_id === mentorId && g.revoked_at === null,
  );
}

function resolvePair(
  actor: UserRecord,
  mentorIdParam?: string | null,
  clientIdParam?: string | null,
): { client: UserRecord; mentor: UserRecord } {
  let client: UserRecord | undefined;
  let mentor: UserRecord | undefined;

  if (actor.role === 'mentor') {
    if (!clientIdParam) {
      throw new AppError(422, 'VALIDATION_ERROR', 'client_id is required for a mentor request.');
    }
    if (mentorIdParam && mentorIdParam !== actor.id) {
      throw new AppError(403, 'MENTOR_ACCESS_DENIED', 'Mentor access requires an active consent grant.');
    }
    const foundClient = store.users.get(clientIdParam);
    if (!foundClient || foundClient.id === actor.id) {
      throw new AppError(403, 'MENTOR_ACCESS_DENIED', 'Mentor access requires an active consent grant.');
    }
    client = foundClient;
    mentor = actor;
  } else {
    if (!mentorIdParam) {
      throw new AppError(422, 'VALIDATION_ERROR', 'mentor_id is required.');
    }
    if (clientIdParam && clientIdParam !== actor.id) {
      throw new AppError(403, 'MENTOR_ACCESS_DENIED', 'Mentor access requires an active consent grant.');
    }
    const foundMentor = store.users.get(mentorIdParam);
    if (!foundMentor || foundMentor.role !== 'mentor') {
      throw new AppError(404, 'MENTOR_NOT_FOUND', 'Mentor not found.');
    }
    client = actor;
    mentor = foundMentor;
  }

  if (!hasActiveGrant(client.id, mentor.id)) {
    throw new AppError(403, 'MENTOR_ACCESS_DENIED', 'Mentor access requires an active consent grant.');
  }

  return { client, mentor };
}

export function createApiRouter(): Router {
  const router = Router();

  router.get('/api/v1/healthz', (_req, res) => {
    res.json({ status: 'ok' });
  });
  router.get('/healthz', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // --- Auth routes ---
  router.post('/api/v1/auth/register', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = normalizeEmail(body.email);
    const password = validatePasswordInput(body.password, 'password');
    const username = normalizeUsername(body.username);
    const first_name = normalizePersonName(body.first_name, 'first_name');
    const last_name = normalizePersonName(body.last_name, 'last_name');
    const phone_number = normalizePhoneNumber(body.phone_number);

    for (const existing of store.users.values()) {
      if (existing.email === email) {
        throw new AppError(400, 'EMAIL_ALREADY_EXISTS', 'Email is already registered.');
      }
      if (existing.username === username) {
        throw new AppError(400, 'USERNAME_ALREADY_EXISTS', 'Username is already taken.');
      }
    }

    const user: UserRecord = {
      id: crypto.randomUUID(),
      email,
      password_hash: hashPassword(password),
      role: 'user',
      timezone: 'UTC',
      username,
      first_name,
      last_name,
      phone_number,
      created_at: new Date().toISOString(),
    };
    store.users.set(user.id, user);
    res.status(201).json(serializeUser(user));
  });

  router.post('/api/v1/auth/login', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const normalized = normalizeLoginIdentifier(body.identifier);
    const password = validatePasswordInput(body.password, 'password', 1);
    const rememberMe = Boolean(body.remember_me);

    const matches: UserRecord[] = [];
    for (const candidate of store.users.values()) {
      if (candidate.email === normalized || candidate.phone_number === normalized) {
        matches.push(candidate);
      }
    }

    const user = matches.length === 1 ? matches[0] : null;
    const hash = user ? user.password_hash : DUMMY_PASSWORD_HASH;
    if (!verifyPassword(password, hash) || !user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    const { accessToken, refreshToken } = issueSessionTokens(user);
    setTokenCookies(req, res, accessToken, refreshToken, rememberMe);
    res.json({ message: 'Logged in successfully' });
  });

  router.post('/api/v1/auth/forgot-password', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = normalizeEmail(body.email);

    let targetUser: UserRecord | undefined;
    for (const user of store.users.values()) {
      if (user.email === email) {
        targetUser = user;
        break;
      }
    }

    if (targetUser) {
      const nowMs = Date.now();
      let latestCreated = 0;
      for (const row of store.passwordResetTokens.values()) {
        if (row.user_id === targetUser.id && row.created_at > latestCreated) {
          latestCreated = row.created_at;
        }
      }
      if (nowMs - latestCreated >= PASSWORD_RESET_RESEND_SECONDS * 1000) {
        const rawToken = generateOpaqueToken();
        const tokenHash = hashToken(rawToken);
        store.passwordResetTokens.set(tokenHash, {
          id: crypto.randomUUID(),
          user_id: targetUser.id,
          token_hash: tokenHash,
          expires_at: nowMs + PASSWORD_RESET_TTL_MINUTES * 60 * 1000,
          used_at: null,
          created_at: nowMs,
        });
        console.info(`[auth] Password reset link for ${email}: /reset-password?token=${rawToken}`);
      }
    }

    res.json({ message: 'Reset link sent' });
  });

  router.post('/api/v1/auth/reset-password', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const token = validateRequiredText(body.token, 'token', 200);
    const newPassword = validatePasswordInput(body.new_password, 'new_password');

    const nowMs = Date.now();
    const row = store.passwordResetTokens.get(hashToken(token));
    if (!row || row.used_at !== null || row.expires_at <= nowMs) {
      throw new AppError(
        400,
        'INVALID_RESET_TOKEN',
        'This password reset link is invalid or has expired.',
      );
    }

    const user = store.users.get(row.user_id);
    if (!user) {
      throw new AppError(
        400,
        'INVALID_RESET_TOKEN',
        'This password reset link is invalid or has expired.',
      );
    }

    user.password_hash = hashPassword(newPassword);
    row.used_at = nowMs;

    for (const resetRow of store.passwordResetTokens.values()) {
      if (resetRow.user_id === user.id && resetRow.used_at === null) {
        resetRow.used_at = nowMs;
      }
    }
    for (const refreshRow of store.refreshTokens.values()) {
      if (refreshRow.user_id === user.id && refreshRow.revoked_at === null) {
        refreshRow.revoked_at = nowMs;
      }
    }

    res.json({ message: 'Password reset successfully' });
  });

  router.post('/api/v1/auth/refresh', (req, res) => {
    const presented = req.cookies?.refresh_token as string | undefined;
    if (!presented) {
      throw new AppError(401, 'UNAUTHORIZED', 'Refresh token is required');
    }

    const nowMs = Date.now();
    const row = store.refreshTokens.get(hashToken(presented));
    if (!row) {
      throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired.');
    }

    if (row.revoked_at !== null) {
      revokeFamily(row.family_id, nowMs);
      throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired.');
    }

    if (row.expires_at <= nowMs) {
      throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired.');
    }

    const user = store.users.get(row.user_id);
    if (!user) {
      throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired.');
    }

    row.revoked_at = nowMs;
    const newRefreshToken = generateOpaqueToken();
    const newHash = hashToken(newRefreshToken);
    store.refreshTokens.set(newHash, {
      id: crypto.randomUUID(),
      user_id: user.id,
      token_hash: newHash,
      family_id: row.family_id,
      expires_at: nowMs + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
      revoked_at: null,
    });

    const accessToken = createAccessToken(user.id, user.role);
    const persistent = Boolean(req.cookies?.[REMEMBER_COOKIE]);
    setTokenCookies(req, res, accessToken, newRefreshToken, persistent);
    res.json({ message: 'Tokens refreshed successfully' });
  });

  router.get('/api/v1/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json(serializeMe(req.currentUser!));
  });

  router.put('/api/v1/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const hasFirst = 'first_name' in body;
    const hasLast = 'last_name' in body;
    const hasPhone = 'phone_number' in body;

    if (!hasFirst && !hasLast && !hasPhone) {
      throw new AppError(422, 'VALIDATION_ERROR', 'at least one field must be provided');
    }

    if (hasFirst) {
      user.first_name = normalizePersonName(body.first_name, 'first_name');
    }
    if (hasLast) {
      user.last_name = normalizePersonName(body.last_name, 'last_name');
    }
    if (hasPhone) {
      user.phone_number = normalizePhoneNumber(body.phone_number);
    }

    res.json(serializeMe(user));
  });

  router.put('/api/v1/auth/me/password', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const currentPassword = validatePasswordInput(body.current_password, 'current_password', 1);
    const newPassword = validatePasswordInput(body.new_password, 'new_password');

    if (!verifyPassword(currentPassword, user.password_hash)) {
      throw new AppError(400, 'INVALID_CURRENT_PASSWORD', 'Current password is incorrect.');
    }

    user.password_hash = hashPassword(newPassword);

    const currentRefresh = req.cookies?.refresh_token as string | undefined;
    const currentFamily = currentRefresh
      ? store.refreshTokens.get(hashToken(currentRefresh))?.family_id ?? null
      : null;

    const nowMs = Date.now();
    for (const row of store.refreshTokens.values()) {
      if (
        row.user_id === user.id &&
        row.revoked_at === null &&
        (currentFamily === null || row.family_id !== currentFamily)
      ) {
        row.revoked_at = nowMs;
      }
    }

    res.json({ message: 'Password changed successfully' });
  });

  router.put('/api/v1/auth/me/timezone', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const timezone = validateIanaTimezone(body.timezone);
    user.timezone = timezone;
    res.json({ message: 'Timezone updated successfully', timezone });
  });

  router.post('/api/v1/auth/logout', (req, res) => {
    const refreshToken = req.cookies?.refresh_token as string | undefined;
    if (refreshToken) {
      const row = store.refreshTokens.get(hashToken(refreshToken));
      if (row) {
        revokeFamily(row.family_id, Date.now());
      }
    }
    clearTokenCookies(req, res);
    res.json({ message: 'Logged out successfully' });
  });

  // --- Routines ---
  router.get('/api/v1/routines', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);

    const owned = Array.from(store.routines.values())
      .filter((r) => r.user_id === user.id && r.deleted_at === null)
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));

    const page = owned.slice(offset, offset + limit).map(serializeRoutine);
    res.json({ items: page, total: owned.length });
  });

  router.post('/api/v1/routines', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = validateRequiredText(body.title, 'title', 200);
    const description = validateOptionalText(body.description);
    const now = new Date().toISOString();

    const routine = {
      id: crypto.randomUUID(),
      user_id: user.id,
      title,
      description,
      is_active: true,
      deleted_at: null,
      created_at: now,
      updated_at: now,
    };
    store.routines.set(routine.id, routine);
    res.status(201).json(serializeRoutine(routine));
  });

  router.get('/api/v1/routines/:routineId', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const routine = store.routines.get(req.params.routineId);
    if (!routine || routine.user_id !== user.id || routine.deleted_at !== null) {
      throw new AppError(404, 'ROUTINE_NOT_FOUND', 'Routine not found.');
    }
    res.json(serializeRoutine(routine));
  });

  router.put('/api/v1/routines/:routineId', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const routine = store.routines.get(req.params.routineId);
    if (!routine || routine.user_id !== user.id || routine.deleted_at !== null) {
      throw new AppError(404, 'ROUTINE_NOT_FOUND', 'Routine not found.');
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const hasTitle = 'title' in body;
    const hasDesc = 'description' in body;
    if (!hasTitle && !hasDesc) {
      throw new AppError(422, 'VALIDATION_ERROR', 'at least one field must be provided');
    }

    if (hasTitle) {
      routine.title = validateRequiredText(body.title, 'title', 200);
    }
    if (hasDesc) {
      routine.description = validateOptionalText(body.description);
    }
    routine.updated_at = new Date().toISOString();
    res.json(serializeRoutine(routine));
  });

  router.delete('/api/v1/routines/:routineId', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const routine = store.routines.get(req.params.routineId);
    if (!routine || routine.user_id !== user.id || routine.deleted_at !== null) {
      throw new AppError(404, 'ROUTINE_NOT_FOUND', 'Routine not found.');
    }
    routine.deleted_at = new Date().toISOString();
    routine.is_active = false;
    routine.updated_at = routine.deleted_at;
    res.status(204).end();
  });

  // --- Checklist ---
  router.get('/api/v1/checklist-items', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const items = Array.from(store.checklistItems.values())
      .filter((i) => i.user_id === user.id)
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
    const done = items.filter((i) => i.is_done).length;
    res.json({ items: items.map(serializeChecklistItem), total: items.length, done });
  });

  router.post('/api/v1/checklist-items', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = validateRequiredText(body.title, 'title', 200);
    const now = new Date().toISOString();
    const item = {
      id: crypto.randomUUID(),
      user_id: user.id,
      title,
      is_done: false,
      created_at: now,
      updated_at: now,
    };
    store.checklistItems.set(item.id, item);
    res.status(201).json(serializeChecklistItem(item));
  });

  router.put('/api/v1/checklist-items/:itemId', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const item = store.checklistItems.get(req.params.itemId);
    if (!item || item.user_id !== user.id) {
      throw new AppError(404, 'CHECKLIST_ITEM_NOT_FOUND', 'Checklist item not found.');
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const hasTitle = 'title' in body;
    const hasDone = 'is_done' in body;
    if (!hasTitle && !hasDone) {
      throw new AppError(422, 'VALIDATION_ERROR', 'at least one field must be provided');
    }
    if (hasTitle) {
      item.title = validateRequiredText(body.title, 'title', 200);
    }
    if (hasDone) {
      if (typeof body.is_done !== 'boolean') {
        throw new AppError(422, 'VALIDATION_ERROR', 'is_done must be a boolean');
      }
      item.is_done = body.is_done;
    }
    item.updated_at = new Date().toISOString();
    res.json(serializeChecklistItem(item));
  });

  router.delete('/api/v1/checklist-items/:itemId', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const item = store.checklistItems.get(req.params.itemId);
    if (!item || item.user_id !== user.id) {
      throw new AppError(404, 'CHECKLIST_ITEM_NOT_FOUND', 'Checklist item not found.');
    }
    store.checklistItems.delete(item.id);
    res.status(204).end();
  });

  // --- Notes ---
  router.get('/api/v1/notes', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const notes = Array.from(store.notes.values())
      .filter((n) => n.user_id === user.id)
      .sort(
        (a, b) =>
          b.updated_at.localeCompare(a.updated_at) ||
          b.created_at.localeCompare(a.created_at) ||
          a.id.localeCompare(b.id),
      );
    res.json({ items: notes.map(serializeNote), total: notes.length });
  });

  router.post('/api/v1/notes', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = validateRequiredText(body.title, 'title', 200);
    const contentRaw = body.content === undefined ? '' : body.content;
    if (typeof contentRaw !== 'string' || contentRaw.length > 10000) {
      throw new AppError(422, 'VALIDATION_ERROR', 'content: invalid note content');
    }
    const now = new Date().toISOString();
    const note = {
      id: crypto.randomUUID(),
      user_id: user.id,
      title,
      content: contentRaw.trim(),
      created_at: now,
      updated_at: now,
    };
    store.notes.set(note.id, note);
    res.status(201).json(serializeNote(note));
  });

  router.put('/api/v1/notes/:noteId', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const note = store.notes.get(req.params.noteId);
    if (!note || note.user_id !== user.id) {
      throw new AppError(404, 'NOTE_NOT_FOUND', 'Note not found.');
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const hasTitle = 'title' in body;
    const hasContent = 'content' in body;
    if (!hasTitle && !hasContent) {
      throw new AppError(422, 'VALIDATION_ERROR', 'at least one field must be provided');
    }
    if (hasTitle) {
      note.title = validateRequiredText(body.title, 'title', 200);
    }
    if (hasContent) {
      if (typeof body.content !== 'string' || body.content.length > 10000) {
        throw new AppError(422, 'VALIDATION_ERROR', 'content: invalid note content');
      }
      note.content = body.content.trim();
    }
    note.updated_at = new Date().toISOString();
    res.json(serializeNote(note));
  });

  router.delete('/api/v1/notes/:noteId', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const note = store.notes.get(req.params.noteId);
    if (!note || note.user_id !== user.id) {
      throw new AppError(404, 'NOTE_NOT_FOUND', 'Note not found.');
    }
    store.notes.delete(note.id);
    res.status(204).end();
  });

  // --- Calendar Events ---
  router.get('/api/v1/calendar-events', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const start = typeof req.query.start === 'string' ? req.query.start : undefined;
    const end = typeof req.query.end === 'string' ? req.query.end : undefined;

    const events = Array.from(store.calendarEvents.values())
      .filter((e) => {
        if (e.user_id !== user.id) return false;
        if (start && e.event_date < start) return false;
        if (end && e.event_date > end) return false;
        return true;
      })
      .sort(
        (a, b) =>
          a.event_date.localeCompare(b.event_date) ||
          a.created_at.localeCompare(b.created_at),
      );
    res.json({ items: events.map(serializeCalendarEvent), total: events.length });
  });

  router.post('/api/v1/calendar-events', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = validateRequiredText(body.title, 'title', 200);
    if (typeof body.event_date !== 'string' || !DATE_PATTERN.test(body.event_date)) {
      throw new AppError(422, 'VALIDATION_ERROR', 'event_date: invalid date');
    }

    let eventTime: string | null = null;
    if (body.event_time !== undefined && body.event_time !== null && body.event_time !== '') {
      if (typeof body.event_time !== 'string') {
        throw new AppError(422, 'VALIDATION_ERROR', 'event_time: invalid time');
      }
      const match = TIME_PATTERN.exec(body.event_time.trim());
      if (!match) {
        throw new AppError(422, 'VALIDATION_ERROR', 'event_time: invalid time');
      }
      eventTime = `${match[1]}:${match[2]}:${match[3] ?? '00'}`;
    }

    const event = {
      id: crypto.randomUUID(),
      user_id: user.id,
      title,
      event_date: body.event_date,
      event_time: eventTime,
      created_at: new Date().toISOString(),
    };
    store.calendarEvents.set(event.id, event);
    res.status(201).json(serializeCalendarEvent(event));
  });

  router.delete('/api/v1/calendar-events/:eventId', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const event = store.calendarEvents.get(req.params.eventId);
    if (!event || event.user_id !== user.id) {
      throw new AppError(404, 'CALENDAR_EVENT_NOT_FOUND', 'Calendar event not found.');
    }
    store.calendarEvents.delete(event.id);
    res.status(204).end();
  });

  // --- Mentors & Consent ---
  router.get('/api/v1/mentors', requireAuth, (_req: AuthedRequest, res) => {
    const mentors = Array.from(store.users.values())
      .filter((u) => u.role === 'mentor')
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id))
      .map(mentorSummary);
    res.json({ items: mentors, total: mentors.length });
  });

  router.get('/api/v1/mentors/selected', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const active = store.mentorGrants
      .filter((g) => g.user_id === user.id && g.revoked_at === null)
      .sort((a, b) => b.granted_at.localeCompare(a.granted_at));

    const mentor = active.length > 0 ? store.users.get(active[0].mentor_id) : undefined;
    res.json({ mentor: mentor && mentor.role === 'mentor' ? mentorSummary(mentor) : null });
  });

  router.put('/api/v1/mentors/selected', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const mentorId = typeof body.mentor_id === 'string' ? body.mentor_id : '';
    const mentor = store.users.get(mentorId);
    if (!mentor || mentor.role !== 'mentor') {
      throw new AppError(404, 'MENTOR_NOT_FOUND', 'Mentor not found.');
    }

    const now = new Date().toISOString();
    for (const g of store.mentorGrants) {
      if (g.user_id === user.id && g.mentor_id !== mentorId && g.revoked_at === null) {
        g.revoked_at = now;
      }
    }

    const existing = store.mentorGrants.find(
      (g) => g.user_id === user.id && g.mentor_id === mentorId,
    );
    if (!existing) {
      store.mentorGrants.push({
        id: crypto.randomUUID(),
        user_id: user.id,
        mentor_id: mentorId,
        granted_at: now,
        revoked_at: null,
      });
    } else if (existing.revoked_at !== null) {
      existing.revoked_at = null;
      existing.granted_at = now;
    }

    res.json(mentorSummary(mentor));
  });

  router.delete('/api/v1/mentors/selected', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const now = new Date().toISOString();
    for (const g of store.mentorGrants) {
      if (g.user_id === user.id && g.revoked_at === null) {
        g.revoked_at = now;
      }
    }
    res.status(204).end();
  });

  router.get(
    '/api/v1/mentors/me/clients',
    requireAuth,
    requireRole('mentor'),
    (req: AuthedRequest, res) => {
      const mentor = req.currentUser!;
      const clientIds = new Set(
        store.mentorGrants
          .filter((g) => g.mentor_id === mentor.id && g.revoked_at === null)
          .map((g) => g.user_id),
      );
      const clients = Array.from(clientIds)
        .map((id) => store.users.get(id))
        .filter((u): u is UserRecord => Boolean(u))
        .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id))
        .map((c) => ({ id: c.id, name: displayName(c) }));

      res.json({ items: clients, total: clients.length });
    },
  );

  // --- Mentor Messages ---
  router.get('/api/v1/mentor-messages', requireAuth, (req: AuthedRequest, res) => {
    const actor = req.currentUser!;
    const mentorId = typeof req.query.mentor_id === 'string' ? req.query.mentor_id : null;
    const clientId = typeof req.query.client_id === 'string' ? req.query.client_id : null;
    const { client, mentor } = resolvePair(actor, mentorId, clientId);

    const items = store.mentorMessages
      .filter((m) => m.user_id === client.id && m.mentor_id === mentor.id)
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
    res.json({ items, total: items.length });
  });

  router.post('/api/v1/mentor-messages', requireAuth, (req: AuthedRequest, res) => {
    const actor = req.currentUser!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const text = validateRequiredText(body.body, 'body', 4000);
    const mentorId = typeof body.mentor_id === 'string' ? body.mentor_id : null;
    const clientId = typeof body.client_id === 'string' ? body.client_id : null;
    const { client, mentor } = resolvePair(actor, mentorId, clientId);

    const message = {
      id: crypto.randomUUID(),
      user_id: client.id,
      mentor_id: mentor.id,
      sender_id: actor.id,
      body: text,
      created_at: new Date().toISOString(),
    };
    store.mentorMessages.push(message);
    res.status(201).json({
      id: message.id,
      body: message.body,
      sender_id: message.sender_id,
      created_at: message.created_at,
    });
  });

  // --- Mentor Programs ---
  router.get('/api/v1/mentor-programs', requireAuth, (req: AuthedRequest, res) => {
    const actor = req.currentUser!;
    const clientId = typeof req.query.client_id === 'string' ? req.query.client_id : null;

    const programs = Array.from(store.mentorPrograms.values())
      .filter((p) => {
        if (actor.role === 'mentor') {
          if (p.mentor_id !== actor.id) return false;
          if (clientId && p.user_id !== clientId) return false;
          return true;
        }
        return p.user_id === actor.id;
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at) || a.id.localeCompare(b.id))
      .map((p) => ({
        id: p.id,
        mentor_id: p.mentor_id,
        title: p.title,
        description: p.description,
        category: p.category,
        routine_id: p.routine_id,
        created_at: p.created_at,
      }));

    res.json({ items: programs, total: programs.length });
  });

  router.post(
    '/api/v1/mentor-programs',
    requireAuth,
    requireRole('mentor'),
    (req: AuthedRequest, res) => {
      const mentor = req.currentUser!;
      const body = (req.body ?? {}) as Record<string, unknown>;
      const clientId = typeof body.client_id === 'string' ? body.client_id : '';
      const title = validateRequiredText(body.title, 'title', 200);
      const description = validateOptionalText(body.description, 10000);
      const category = body.category as ProgramCategory;
      if (!['study', 'sport', 'life', 'other'].includes(category)) {
        throw new AppError(422, 'VALIDATION_ERROR', 'category: invalid category');
      }

      const client = store.users.get(clientId);
      if (!client || client.id === mentor.id || !hasActiveGrant(client.id, mentor.id)) {
        throw new AppError(
          403,
          'MENTOR_ACCESS_DENIED',
          'Mentor access requires an active consent grant.',
        );
      }

      const program = {
        id: crypto.randomUUID(),
        user_id: client.id,
        mentor_id: mentor.id,
        title,
        description,
        category,
        routine_id: null,
        created_at: new Date().toISOString(),
      };
      store.mentorPrograms.set(program.id, program);
      res.status(201).json({
        id: program.id,
        mentor_id: program.mentor_id,
        title: program.title,
        description: program.description,
        category: program.category,
        routine_id: program.routine_id,
        created_at: program.created_at,
      });
    },
  );

  router.post(
    '/api/v1/mentor-programs/:programId/adopt',
    requireAuth,
    (req: AuthedRequest, res) => {
      const user = req.currentUser!;
      const program = store.mentorPrograms.get(req.params.programId);
      if (!program || program.user_id !== user.id) {
        throw new AppError(404, 'MENTOR_PROGRAM_NOT_FOUND', 'Mentor program not found.');
      }
      if (program.routine_id !== null) {
        throw new AppError(
          409,
          'PROGRAM_ALREADY_ADOPTED',
          'This program has already been adopted.',
        );
      }

      const now = new Date().toISOString();
      const routine = {
        id: crypto.randomUUID(),
        user_id: user.id,
        title: program.title,
        description: program.description,
        is_active: true,
        deleted_at: null,
        created_at: now,
        updated_at: now,
      };
      store.routines.set(routine.id, routine);
      program.routine_id = routine.id;

      res.json({
        id: program.id,
        mentor_id: program.mentor_id,
        title: program.title,
        description: program.description,
        category: program.category,
        routine_id: program.routine_id,
        created_at: program.created_at,
      });
    },
  );

  // --- Mentor Applications ---
  router.get('/api/v1/mentor-applications/me', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const found = Array.from(store.mentorApplications.values()).find(
      (a) => a.user_id === user.id,
    );
    res.json({ application: found ? serializeApplication(found) : null });
  });

  router.post(
    '/api/v1/mentor-applications',
    requireAuth,
    requireRole('user'),
    (req: AuthedRequest, res) => {
      const user = req.currentUser!;
      if ((user.role as string) === 'mentor') {
        throw new AppError(409, 'ALREADY_MENTOR', 'This account already has the mentor role.');
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const expertise = validateRequiredText(body.expertise, 'expertise', 200);
      const bio = validateRequiredText(body.bio, 'bio', 5000);
      const documents = validateOptionalText(body.documents, 2000);
      const now = new Date().toISOString();

      let app = Array.from(store.mentorApplications.values()).find(
        (a) => a.user_id === user.id,
      );
      if (!app) {
        app = {
          id: crypto.randomUUID(),
          user_id: user.id,
          expertise,
          bio,
          documents,
          status: 'pending',
          created_at: now,
          updated_at: now,
          reviewed_at: null,
          reviewed_by: null,
        };
        store.mentorApplications.set(app.id, app);
      } else {
        if (app.status === 'approved') {
          throw new AppError(409, 'ALREADY_MENTOR', 'This account already has the mentor role.');
        }
        app.expertise = expertise;
        app.bio = bio;
        app.documents = documents;
        app.status = 'pending';
        app.updated_at = now;
        app.reviewed_at = null;
        app.reviewed_by = null;
      }

      res.status(201).json(serializeApplication(app));
    },
  );

  router.get(
    '/api/v1/admin/mentor-applications',
    requireAuth,
    requireRole('admin'),
    (req: AuthedRequest, res) => {
      const statusFilter =
        typeof req.query.status === 'string'
          ? (req.query.status as ApplicationStatus)
          : undefined;
      if (statusFilter && !['pending', 'approved', 'rejected'].includes(statusFilter)) {
        throw new AppError(422, 'VALIDATION_ERROR', 'status: invalid status');
      }

      const items = Array.from(store.mentorApplications.values())
        .filter((a) => (!statusFilter ? true : a.status === statusFilter))
        .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id))
        .map((a) => {
          const applicant = store.users.get(a.user_id);
          return {
            ...serializeApplication(a),
            applicant_name: applicant ? displayName(applicant) : 'کاربر',
            applicant_email: applicant?.email ?? '',
          };
        });

      res.json({ items, total: items.length });
    },
  );

  router.post(
    '/api/v1/admin/mentor-applications/:applicationId/approve',
    requireAuth,
    requireRole('admin'),
    (req: AuthedRequest, res) => {
      const admin = req.currentUser!;
      const app = store.mentorApplications.get(req.params.applicationId);
      if (!app) {
        throw new AppError(404, 'MENTOR_APPLICATION_NOT_FOUND', 'Mentor application not found.');
      }
      if (app.status !== 'pending') {
        throw new AppError(
          409,
          'MENTOR_APPLICATION_NOT_PENDING',
          'This mentor application has already been reviewed.',
        );
      }

      const applicant = store.users.get(app.user_id);
      if (!applicant) {
        throw new AppError(404, 'MENTOR_APPLICATION_NOT_FOUND', 'Mentor application not found.');
      }

      applicant.role = 'mentor';
      store.mentorProfiles.set(applicant.id, {
        user_id: applicant.id,
        headline: app.expertise.slice(0, 120),
        bio: app.bio,
      });

      const now = new Date().toISOString();
      app.status = 'approved';
      app.reviewed_at = now;
      app.reviewed_by = admin.id;
      app.updated_at = now;

      res.json(serializeApplication(app));
    },
  );

  router.post(
    '/api/v1/admin/mentor-applications/:applicationId/reject',
    requireAuth,
    requireRole('admin'),
    (req: AuthedRequest, res) => {
      const admin = req.currentUser!;
      const app = store.mentorApplications.get(req.params.applicationId);
      if (!app) {
        throw new AppError(404, 'MENTOR_APPLICATION_NOT_FOUND', 'Mentor application not found.');
      }
      if (app.status !== 'pending') {
        throw new AppError(
          409,
          'MENTOR_APPLICATION_NOT_PENDING',
          'This mentor application has already been reviewed.',
        );
      }

      const now = new Date().toISOString();
      app.status = 'rejected';
      app.reviewed_at = now;
      app.reviewed_by = admin.id;
      app.updated_at = now;

      res.json(serializeApplication(app));
    },
  );

  return router;
}
