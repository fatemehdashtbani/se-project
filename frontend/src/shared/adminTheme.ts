/**
 * Admin panel palette (F-040).
 *
 * The public pages drive their colours from Tailwind's slate custom
 * properties, so the global theme switch repaints them automatically. The admin
 * panel has its own purple surfaces, which are declared here for both themes
 * and applied as CSS custom properties on the panel shell (see `AdminLayout`).
 * Both palettes must always declare the same token set.
 */

import type { Theme } from './theme';

export type AdminThemeTokens = Readonly<Record<string, string>>;

const LIGHT: AdminThemeTokens = {
  '--admin-purple-600': '#7c3aed',
  '--admin-bg': '#f7f5ff',
  '--admin-surface': '#ffffff',
  '--admin-text': '#2e1065',
  '--admin-heading': '#3b0764',
  '--admin-muted': '#7c6a9a',
  '--admin-border': '#eee6ff',
  '--admin-border-strong': '#ddd6fe',
  '--admin-icon-bg': '#ede9fe',
  '--admin-header-bg': 'rgba(255, 255, 255, 0.9)',
  '--admin-table-head-bg': '#f5f3ff',
  '--admin-table-head-text': '#4c1d95',
  '--admin-table-border': '#f1ebff',
  '--admin-table-hover': '#faf7ff',
  '--admin-active-bg': '#ffffff',
  '--admin-active-text': '#4c1d95',
  '--admin-sidebar-from': '#3b0764',
  '--admin-sidebar-to': '#5b21b6',
  '--admin-sidebar-text': '#f5f3ff',
  '--admin-sidebar-muted': '#ddd6fe',
};

const DARK: AdminThemeTokens = {
  '--admin-purple-600': '#a78bfa',
  '--admin-bg': '#0f081d',
  '--admin-surface': '#1a1030',
  '--admin-text': '#e9e3f7',
  '--admin-heading': '#f5f0ff',
  '--admin-muted': '#b9a8d6',
  '--admin-border': '#2f2149',
  '--admin-border-strong': '#46336b',
  '--admin-icon-bg': '#2c1b4a',
  '--admin-header-bg': 'rgba(26, 16, 48, 0.9)',
  '--admin-table-head-bg': '#241640',
  '--admin-table-head-text': '#ddd6fe',
  '--admin-table-border': '#2f2149',
  '--admin-table-hover': '#241640',
  '--admin-active-bg': '#ede9fe',
  '--admin-active-text': '#4c1d95',
  '--admin-sidebar-from': '#1b0b33',
  '--admin-sidebar-to': '#33115c',
  '--admin-sidebar-text': '#f5f3ff',
  '--admin-sidebar-muted': '#c4b5fd',
};

export const ADMIN_THEME_TOKENS: Record<Theme, AdminThemeTokens> = {
  light: LIGHT,
  dark: DARK,
};

/** The CSS custom properties the admin shell applies for the current theme. */
export function adminThemeStyle(theme: Theme): Record<string, string> {
  return { ...ADMIN_THEME_TOKENS[theme] };
}
