import { defineStore } from 'pinia';
import { apiRequest } from '@/shared/api/client';

export type UserRole = 'user' | 'mentor' | 'admin';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  plan_code?: 'free' | 'pro';
  timezone: string;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  phone_number: string | null;
}

/** Registration form values, using the client's camelCase naming. */
export interface RegisterPayload {
  email: string;
  password: string;
  username: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
}

/** Editable profile fields collected by the profile form. */
export interface ProfilePayload {
  firstName: string;
  lastName: string;
  phoneNumber: string;
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    isLoading: false,
  }),

  actions: {
    /** Authenticate with an email or phone identifier plus the password.
     *
     * ``rememberMe`` asks the server for persistent cookies so the session
     * survives closing the browser; without it the cookies end with the
     * browser session.
     */
    async login(
      identifier: string,
      password: string,
      rememberMe = false,
    ): Promise<void> {
      this.isLoading = true;

      try {
        await apiRequest<{ message: string }>('/api/v1/auth/login', {
          method: 'POST',
          body: { identifier, password, remember_me: rememberMe },
        });

        // Login only returns a message; the session cookie is the real state.
        this.user = await apiRequest<User>('/api/v1/auth/me', { method: 'GET' });
      } catch (error) {
        // A rejected login must not leave a stale identity behind.
        this.user = null;
        throw error;
      } finally {
        this.isLoading = false;
      }
    },

    /** Revoke the session server-side, then forget the user locally. */
    async logout(): Promise<void> {
      try {
        await apiRequest<{ message: string }>('/api/v1/auth/logout', {
          method: 'POST',
        });
      } finally {
        // The local session ends even if the server is unreachable.
        this.user = null;
      }
    },

    /** Persist a new IANA timezone and mirror the value the server stored. */
    async updateTimezone(timezone: string): Promise<void> {
      const response = await apiRequest<{ message: string; timezone: string }>(
        '/api/v1/auth/me/timezone',
        { method: 'PUT', body: { timezone } },
      );

      if (this.user) {
        this.user.timezone = response.timezone;
      }
    },

    /** Persist the editable profile fields and mirror the stored user. */
    async updateProfile(payload: ProfilePayload): Promise<void> {
      const user = await apiRequest<User>('/api/v1/auth/me', {
        method: 'PUT',
        body: {
          first_name: payload.firstName,
          last_name: payload.lastName,
          phone_number: payload.phoneNumber,
        },
      });

      this.user = user;
    },

    /** Replace the account password after the server verifies the current one. */
    async changePassword(currentPassword: string, newPassword: string): Promise<void> {
      await apiRequest<{ message: string }>('/api/v1/auth/me/password', {
        method: 'PUT',
        body: {
          current_password: currentPassword,
          new_password: newPassword,
        },
      });
    },

    /** Create an account, then immediately establish a session for it.
     *
     * The outer isLoading guard keeps the submit button disabled across the
     * register→login→me sequence instead of flickering in between calls.
     */
    async register(payload: RegisterPayload): Promise<void> {
      this.isLoading = true;

      try {
        await apiRequest<unknown>('/api/v1/auth/register', {
          method: 'POST',
          body: {
            email: payload.email,
            password: payload.password,
            username: payload.username,
            first_name: payload.firstName,
            last_name: payload.lastName,
            phone_number: payload.phoneNumber,
          },
        });

        await this.login(payload.email, payload.password, true);
      } finally {
        this.isLoading = false;
      }
    },

    /** Ask the backend to email a single-use password-reset link (F-022). */
    async forgotPassword(email: string): Promise<void> {
      await apiRequest<{ message: string }>('/api/v1/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });
    },

    /** Set a new password using the token from the reset email. */
    async resetPassword(token: string, newPassword: string): Promise<void> {
      await apiRequest<{ message: string }>('/api/v1/auth/reset-password', {
        method: 'POST',
        body: { token, new_password: newPassword },
      });
    },

    /** Hydrate the store from the HttpOnly session cookie on app boot. */
    async init(): Promise<void> {
      try {
        this.user = await apiRequest<User>('/api/v1/auth/me', { method: 'GET' });
      } catch {
        // No valid session (typically 401): the visitor is simply signed out.
        this.user = null;
      }
    },
  },
});
