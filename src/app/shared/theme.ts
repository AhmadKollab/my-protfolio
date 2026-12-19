/** The accent as canvas and WebGL code needs it. Its one definition is `--theme-accent` in styles.css. */
export const ACCENT =
  getComputedStyle(document.documentElement).getPropertyValue('--theme-accent').trim() || '#ff6a3d';
