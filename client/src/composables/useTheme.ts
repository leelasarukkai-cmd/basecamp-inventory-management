import { ref, readonly } from 'vue'
import type { Theme } from '../types'

const STORAGE_KEY = 'catalyst-theme'
const theme = ref<Theme>('light')

function apply(next: Theme): void {
  theme.value = next
  document.documentElement.setAttribute('data-theme', next)
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // localStorage may be unavailable (private mode); ignore.
  }
}

function resolveInitial(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // ignore
  }
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  return prefersDark ? 'dark' : 'light'
}

/** Called once at startup (before mount) to apply the persisted/system theme. */
export function initTheme(): void {
  apply(resolveInitial())
}

export function useTheme() {
  const setTheme = (next: Theme): void => apply(next)
  const toggleTheme = (): void => apply(theme.value === 'dark' ? 'light' : 'dark')
  const isDark = () => theme.value === 'dark'

  return {
    theme: readonly(theme),
    isDark,
    setTheme,
    toggleTheme,
  }
}
