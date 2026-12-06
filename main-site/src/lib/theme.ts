import { createTheme } from '@frc2064/ui/theme';

/**
 * Shared site theme store. Defaults to Light mode for first-time public
 * visitors (matching the prepaint script in BaseLayout.astro) while respecting
 * any explicit dark/light toggle saved in localStorage.
 */
export const theme = createTheme({ key: 'site_theme' });

if (typeof document !== 'undefined') {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem('site_theme');
  } catch {
    // Ignore private-mode storage errors
  }
  if (stored !== 'dark' && stored !== 'light') {
    theme.preference = 'light';
    document.documentElement.setAttribute('data-theme', 'light');
  }
}
