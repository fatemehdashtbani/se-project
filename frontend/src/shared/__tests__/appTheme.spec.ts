import { describe, expect, it } from 'vitest';
import { APP_THEME_TOKENS, appThemeStyle } from '../appTheme';
import { ADMIN_THEME_TOKENS } from '../adminTheme';

/** Relative luminance of a `#rrggbb` colour, for "is this really dark?" checks. */
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

const light = APP_THEME_TOKENS.light;
const dark = APP_THEME_TOKENS.dark;

describe('app panel palette (F-042)', () => {
  it('declares the same tokens in both palettes', () => {
    const tokens = Object.keys(light);

    expect(tokens.length).toBeGreaterThanOrEqual(20);
    expect(Object.keys(dark).sort()).toEqual([...tokens].sort());
  });

  it('uses the admin panel palette so the product looks like one system', () => {
    expect(light['--panel-accent']).toBe(ADMIN_THEME_TOKENS.light['--admin-purple-600']);
    expect(light['--panel-bg']).toBe(ADMIN_THEME_TOKENS.light['--admin-bg']);
    expect(light['--panel-surface']).toBe(ADMIN_THEME_TOKENS.light['--admin-surface']);
    expect(light['--panel-text']).toBe(ADMIN_THEME_TOKENS.light['--admin-text']);
    expect(light['--panel-heading']).toBe(ADMIN_THEME_TOKENS.light['--admin-heading']);
    expect(light['--panel-muted']).toBe(ADMIN_THEME_TOKENS.light['--admin-muted']);
    expect(light['--panel-border']).toBe(ADMIN_THEME_TOKENS.light['--admin-border']);
    expect(dark['--panel-bg']).toBe(ADMIN_THEME_TOKENS.dark['--admin-bg']);
    expect(dark['--panel-surface']).toBe(ADMIN_THEME_TOKENS.dark['--admin-surface']);
  });

  it('repaints every surface and text token at night', () => {
    for (const name of [
      '--panel-bg',
      '--panel-surface',
      '--panel-surface-2',
      '--panel-text',
      '--panel-heading',
      '--panel-muted',
      '--panel-border',
      '--panel-field-bg',
    ]) {
      expect(dark[name]).not.toBe(light[name]);
    }
  });

  it('makes the night surfaces actually dark and the light ones bright', () => {
    expect(luminance(dark['--panel-bg']!)).toBeLessThan(0.05);
    expect(luminance(dark['--panel-surface']!)).toBeLessThan(0.05);
    expect(luminance(light['--panel-bg']!)).toBeGreaterThan(0.8);
    expect(luminance(light['--panel-surface']!)).toBeGreaterThan(0.9);
  });

  it('keeps a purple accent with white button text in both palettes', () => {
    expect(luminance(light['--panel-accent']!)).toBeLessThan(0.3);
    expect(luminance(dark['--panel-accent']!)).toBeLessThan(0.4);
    expect(light['--panel-accent']!.startsWith('#')).toBe(true);
  });

  it('hands the shell a copy of the palette so it cannot be mutated', () => {
    const style = appThemeStyle('dark');
    style['--panel-bg'] = '#ffffff';

    expect(APP_THEME_TOKENS.dark['--panel-bg']).toBe('#0f081d');
    expect(appThemeStyle('light')['--panel-surface']).toBe('#ffffff');
  });
});
