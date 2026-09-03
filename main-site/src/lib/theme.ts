import { createTheme } from '@frc2064/ui/theme';

/**
 * One store for the whole site. The key must stay identical to the one
 * passed to `prepaint` in BaseLayout — if they drift, the inline script
 * paints the stale theme and the store corrects it after hydration, which
 * is the exact flash the script exists to prevent.
 */
export const theme = createTheme({ key: 'site_theme' });
