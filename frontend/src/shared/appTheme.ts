/**
 * Signed-in app and auth palette (F-042).
 *
 * The user dashboard and the auth screens share the admin panel's purple
 * palette (F-040) so the product reads as one system: the same accent, the same
 * white/lavender surfaces in the light palette and the same deep-purple surfaces
 * at night. Values are declared here for both themes and applied as CSS custom
 * properties on `.app-shell` (see `AuthLayout` and `DashboardPage`), which
 * `assets/styles/app.css` consumes.
 *
 * Both palettes must always declare the same token set.
 */

import type { Theme } from './theme';

export type AppThemeTokens = Readonly<Record<string, string>>;

const LIGHT: AppThemeTokens = {
  '--panel-accent': '#7c3aed',
  '--panel-accent-strong': '#6d28d9',
  '--panel-accent-soft': '#ede9fe',
  '--panel-accent-text': '#6d28d9',
  '--panel-bg': '#f7f5ff',
  '--panel-surface': '#ffffff',
  '--panel-surface-2': '#fbf9ff',
  '--panel-glass': 'rgba(255, 255, 255, 0.92)',
  '--panel-card-shadow': '0 10px 30px -22px rgba(76, 29, 149, 0.55)',
  '--panel-text': '#2e1065',
  '--panel-heading': '#3b0764',
  '--panel-muted': '#7c6a9a',
  '--panel-border': '#eee6ff',
  '--panel-border-strong': '#ddd6fe',
  '--panel-field-bg': '#ffffff',
  '--panel-field-border': '#ddd6fe',
  '--panel-ring': 'rgba(124, 58, 237, 0.35)',
  '--panel-danger': '#b91c1c',
  '--panel-danger-soft': '#fef2f2',
  '--panel-danger-border': '#fecaca',
  '--panel-success': '#047857',
  '--panel-success-soft': '#ecfdf5',
  '--panel-success-border': '#a7f3d0',
};

const DARK: AppThemeTokens = {
  '--panel-accent': '#8b5cf6',
  '--panel-accent-strong': '#7c3aed',
  '--panel-accent-soft': '#2c1b4a',
  '--panel-accent-text': '#c4b5fd',
  '--panel-bg': '#0f081d',
  '--panel-surface': '#1a1030',
  '--panel-surface-2': '#211538',
  '--panel-glass': 'rgba(26, 16, 48, 0.9)',
  '--panel-card-shadow': '0 10px 30px -22px rgba(0, 0, 0, 0.75)',
  '--panel-text': '#e9e3f7',
  '--panel-heading': '#f5f0ff',
  '--panel-muted': '#b9a8d6',
  '--panel-border': '#2f2149',
  '--panel-border-strong': '#46336b',
  '--panel-field-bg': '#241640',
  '--panel-field-border': '#46336b',
  '--panel-ring': 'rgba(139, 92, 246, 0.45)',
  '--panel-danger': '#fca5a5',
  '--panel-danger-soft': '#3a1720',
  '--panel-danger-border': '#7f1d1d',
  '--panel-success': '#6ee7b7',
  '--panel-success-soft': '#10312a',
  '--panel-success-border': '#065f46',
};

export const APP_THEME_TOKENS: Record<Theme, AppThemeTokens> = {
  light: LIGHT,
  dark: DARK,
};

/** The CSS custom properties an app shell applies for the current theme. */
export function appThemeStyle(theme: Theme): Record<string, string> {
  return { ...APP_THEME_TOKENS[theme] };
}
