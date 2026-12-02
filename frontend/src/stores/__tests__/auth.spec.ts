import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useAuthStore, type User } from '../auth';

const USER: User = {
  id: '6f0f8f2e-8f6a-4d0e-9d3f-2b1c0a9e8d7c',
  email: 'user@example.com',
  role: 'user',
  timezone: 'UTC',
  username: 'user',
  first_name: 'Sara',
  last_name: 'Ahmadi',
  phone_number: '09120000000',
};

const REGISTRATION = {
  email: 'new@example.com',
  password: 'secret123',
  username: 'new_user',
  firstName: 'Sara',
  lastName: 'Ahmadi',
  phoneNumber: '09123456789',
};

let fetchMock: ReturnType<typeof vi.fn>;

function jsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

beforeEach(() => {
  setActivePinia(createPinia());
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useAuthStore (F-023)', () => {
  it('login() authenticates and stores the returned user', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(200, { message: 'Logged in successfully' }))
      .mockResolvedValueOnce(jsonResponse(200, USER));

    const store = useAuthStore();
    await store.login(USER.email, 'secret123');

    expect(store.user).toEqual(USER);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/api/v1/auth/login',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({
          identifier: USER.email,
          password: 'secret123',
          remember_me: false,
        }),
      }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/v1/auth/me',
      expect.objectContaining({ method: 'GET', credentials: 'include' }),
    );
  });

  it('login() keeps the server-owned role in the store for the router guard', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(200, { message: 'Logged in successfully' }))
      .mockResolvedValueOnce(jsonResponse(200, { ...USER, role: 'admin' }));

    const store = useAuthStore();
    await store.login(USER.email, 'secret123');

    // The role comes from /auth/me, never from the form, and must stay in the
    // store so beforeEach can gate /admin (F-038).
    expect(store.user?.role).toBe('admin');
  });

  it('login() accepts a phone number as the identifier', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(200, { message: 'Logged in successfully' }))
      .mockResolvedValueOnce(jsonResponse(200, USER));

    const store = useAuthStore();
    await store.login(USER.phone_number ?? '', 'secret123');

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/api/v1/auth/login',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({
          identifier: USER.phone_number,
          password: 'secret123',
          remember_me: false,
        }),
      }),
    );
    expect(store.user).toEqual(USER);
  });

  it('login() rejects on 401 and keeps the user signed out', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, {
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      }),
    );

    const store = useAuthStore();

    await expect(store.login(USER.email, 'wrong-password')).rejects.toMatchObject({
      status: 401,
      code: 'INVALID_CREDENTIALS',
    });

    expect(store.user).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('login() clears a stale user when authentication fails', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, {
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      }),
    );

    const store = useAuthStore();
    store.$patch({ user: USER });

    await expect(store.login(USER.email, 'wrong-password')).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });

    expect(store.user).toBeNull();
  });

  it('logout() revokes the session and clears the user', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { message: 'Logged out successfully' }));

    const store = useAuthStore();
    store.$patch({ user: USER });

    await store.logout();

    expect(store.user).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/auth/logout',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    );
  });

  it('logout() clears the user even when the API call fails', async () => {
    fetchMock.mockRejectedValueOnce(new Error('network down'));

    const store = useAuthStore();
    store.$patch({ user: USER });

    await expect(store.logout()).rejects.toThrow('network down');

    expect(store.user).toBeNull();
  });

  it('init() hydrates the user from /me', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, USER));

    const store = useAuthStore();
    await store.init();

    expect(store.user).toEqual(USER);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/auth/me',
      expect.objectContaining({ method: 'GET', credentials: 'include' }),
    );
  });

  it('init() leaves the user null when /me returns 401', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(401, {
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse(401, {
          error: { code: 'INVALID_REFRESH_TOKEN', message: 'Invalid refresh token' },
        }),
      );

    const store = useAuthStore();
    await store.init();

    expect(store.user).toBeNull();
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/v1/auth/refresh',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    );
  });

  it('init() restores a remembered session after the access token expired', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(401, {
          error: { code: 'TOKEN_EXPIRED', message: 'Access token has expired' },
        }),
      )
      .mockResolvedValueOnce(jsonResponse(200, { message: 'Tokens refreshed successfully' }))
      .mockResolvedValueOnce(jsonResponse(200, USER));

    const store = useAuthStore();
    await store.init();

    expect(store.user).toEqual(USER);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('updateTimezone() persists the zone and reflects it on the user', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        message: 'Timezone updated successfully',
        timezone: 'Asia/Tehran',
      }),
    );

    const store = useAuthStore();
    store.$patch({ user: USER });

    await store.updateTimezone('Asia/Tehran');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/auth/me/timezone',
      expect.objectContaining({
        method: 'PUT',
        credentials: 'include',
        body: JSON.stringify({ timezone: 'Asia/Tehran' }),
      }),
    );
    expect(store.user?.timezone).toBe('Asia/Tehran');
  });

  it('updateProfile() sends the profile fields and mirrors the stored user', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        ...USER,
        first_name: 'نگار',
        last_name: 'کریمی',
        phone_number: '09123456789',
      }),
    );

    const store = useAuthStore();
    store.$patch({ user: USER });

    await store.updateProfile({
      firstName: 'نگار',
      lastName: 'کریمی',
      phoneNumber: '09123456789',
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/auth/me',
      expect.objectContaining({
        method: 'PUT',
        credentials: 'include',
        body: JSON.stringify({
          first_name: 'نگار',
          last_name: 'کریمی',
          phone_number: '09123456789',
        }),
      }),
    );
    expect(store.user?.first_name).toBe('نگار');
    expect(store.user?.phone_number).toBe('09123456789');
  });

  it('changePassword() posts both passwords and keeps the session', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, { message: 'Password changed successfully' }),
    );

    const store = useAuthStore();
    store.$patch({ user: USER });

    await store.changePassword('secret123', 'new-secret123');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/auth/me/password',
      expect.objectContaining({
        method: 'PUT',
        credentials: 'include',
        body: JSON.stringify({
          current_password: 'secret123',
          new_password: 'new-secret123',
        }),
      }),
    );
    expect(store.user).toEqual(USER);
  });

  it('register() creates the account and signs the user in', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(201, {
          ...USER,
          created_at: '2026-11-22T00:00:00',
        }),
      )
      .mockResolvedValueOnce(jsonResponse(200, { message: 'Logged in successfully' }))
      .mockResolvedValueOnce(jsonResponse(200, USER));

    const store = useAuthStore();
    await store.register(REGISTRATION);

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/api/v1/auth/register',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({
          email: REGISTRATION.email,
          password: REGISTRATION.password,
          username: REGISTRATION.username,
          first_name: REGISTRATION.firstName,
          last_name: REGISTRATION.lastName,
          phone_number: REGISTRATION.phoneNumber,
        }),
      }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/v1/auth/login',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({
          identifier: REGISTRATION.email,
          password: REGISTRATION.password,
          remember_me: true,
        }),
      }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      '/api/v1/auth/me',
      expect.objectContaining({ method: 'GET', credentials: 'include' }),
    );
    expect(store.user).toEqual(USER);
  });

  it('register() does not sign in when the email is already taken', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(400, {
        error: { code: 'EMAIL_ALREADY_EXISTS', message: 'Email is already registered.' },
      }),
    );

    const store = useAuthStore();

    await expect(store.register(REGISTRATION)).rejects.toMatchObject({
      status: 400,
      code: 'EMAIL_ALREADY_EXISTS',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(store.user).toBeNull();
  });

  it('forgotPassword() posts the email to the mock endpoint', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { message: 'Reset link sent' }));

    const store = useAuthStore();
    await store.forgotPassword('user@example.com');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/auth/forgot-password',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ email: 'user@example.com' }),
      }),
    );
  });

  it('forgotPassword() propagates a rejected request', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(422, {
        error: { code: 'VALIDATION_ERROR', message: 'Request validation failed.' },
      }),
    );

    const store = useAuthStore();

    await expect(store.forgotPassword('notanemail')).rejects.toMatchObject({
      status: 422,
      code: 'VALIDATION_ERROR',
    });
  });
});
