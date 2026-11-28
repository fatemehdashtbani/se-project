import { computed, ref, type ComputedRef, type Ref } from 'vue';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'routine-kade-theme';

const theme = ref<Theme>('dark');

function isTheme(value: string | null): value is Theme {
  return value === 'dark' || value === 'light';
}

/**
 * Element Plus surfaces used by the admin panel (F-040). They are set on the
 * root because dialogs, drawers and message boxes teleport to <body>, outside
 * the `.admin-shell` that carries the panel's own tokens.
 */
const ELEMENT_DARK_VARS: Readonly<Record<string, string>> = {
  '--el-bg-color': '#1a1030',
  '--el-bg-color-page': '#0f081d',
  '--el-bg-color-overlay': '#211538',
  '--el-text-color-primary': '#e9e3f7',
  '--el-text-color-regular': '#d6cbee',
  '--el-text-color-secondary': '#b9a8d6',
  '--el-text-color-placeholder': '#8b7aac',
  '--el-text-color-disabled': '#6b5c8a',
  '--el-border-color': '#46336b',
  '--el-border-color-light': '#3a2a5c',
  '--el-border-color-lighter': '#2f2149',
  '--el-border-color-extra-light': '#271a40',
  '--el-fill-color': '#241640',
  '--el-fill-color-light': '#241640',
  '--el-fill-color-lighter': '#211538',
  '--el-fill-color-blank': '#1a1030',
  '--el-mask-color': 'rgba(6, 3, 14, 0.8)',
};

function applyElementPalette(next: Theme): void {
  const root = document.documentElement;

  for (const [name, value] of Object.entries(ELEMENT_DARK_VARS)) {
    if (next === 'dark') {
      root.style.setProperty(name, value);
    } else {
      root.style.removeProperty(name);
    }
  }
}

/** Apply a theme to the document and remember the visitor's choice. */
export function applyTheme(next: Theme): void {
  theme.value = next;
  document.documentElement.dataset.theme = next;
  applyElementPalette(next);

  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Private mode or blocked storage: the theme still applies for this visit.
  }
}

/** Read the persisted theme (default: dark) before the first render. */
export function initTheme(): void {
  let stored: string | null = null;

  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }

  applyTheme(isTheme(stored) ? stored : 'dark');
}

export function useTheme(): {
  theme: Ref<Theme>;
  isDark: ComputedRef<boolean>;
  toggleTheme: () => void;
} {
  return {
    theme,
    isDark: computed(() => theme.value === 'dark'),
    toggleTheme: () => applyTheme(theme.value === 'dark' ? 'light' : 'dark'),
  };
}
