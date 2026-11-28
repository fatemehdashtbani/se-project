import { describe, expect, it } from 'vitest';
import { ADMIN_THEME_TOKENS, adminThemeStyle } from '../adminTheme';

/** Relative luminance of a `#rrggbb` colour, for "is this really dark?" checks. */
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

const light = ADMIN_THEME_TOKENS.light;
const dark = ADMIN_THEME_TOKENS.dark;

describe('admin panel palette (F-040)', () => {
  it('declares the same tokens in both palettes', () => {
    const tokens = Object.keys(light);

    expect(tokens.length).toBeGreaterThanOrEqual(15);
    expect(Object.keys(dark).sort()).toEqual([...tokens].sort());
  });

  it('repaints every surface and text token at night', () => {
    for (const name of [
      '--admin-bg',
      '--admin-surface',
      '--admin-text',
      '--admin-heading',
      '--admin-muted',
      '--admin-border',
      '--admin-header-bg',
      '--admin-table-head-bg',
      '--admin-sidebar-from',
    ]) {
      expect(dark[name]).not.toBe(light[name]);
    }
  });

  it('makes the night surfaces actually dark and the light ones bright', () => {
    expect(luminance(dark['--admin-bg']!)).toBeLessThan(0.05);
    expect(luminance(dark['--admin-surface']!)).toBeLessThan(0.05);
    expect(luminance(light['--admin-bg']!)).toBeGreaterThan(0.8);
    expect(luminance(light['--admin-surface']!)).toBeGreaterThan(0.9);
  });

  it('keeps the light palette white/purple and the accent readable at night', () => {
    expect(light['--admin-surface']).toBe('#ffffff');
    expect(light['--admin-bg']).toBe('#f7f5ff');
    expect(light['--admin-active-bg']).toBe('#ffffff');
    expect(dark['--admin-active-bg']).toBe('#ede9fe');
  });

  it('hands the shell a copy of the palette so it cannot be mutated', () => {
    const style = adminThemeStyle('dark');
    style['--admin-bg'] = '#ffffff';

    expect(ADMIN_THEME_TOKENS.dark['--admin-bg']).toBe('#0f081d');
    expect(adminThemeStyle('light')['--admin-surface']).toBe('#ffffff');
  });
});
