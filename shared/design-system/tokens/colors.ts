/** Legacy compatibility tokens. App colors live in src/app/globals.css. */
export const defaultBrandColors = {
  navy: 'var(--token-panel-deep)', navyDark: 'var(--token-primary)', navyLight: 'var(--token-primary-soft)',
  teal: 'var(--token-success)', tealDark: 'var(--token-success)', tealLight: 'var(--token-success-soft)',
  cream: 'var(--token-bg)', logoAccent: 'var(--token-accent)',
} as const;

export type BrandColor = keyof typeof defaultBrandColors;

export const brandColorVars: Record<BrandColor, string> = {
  navy: '--token-panel-deep', navyDark: '--token-primary', navyLight: '--token-primary-soft',
  teal: '--token-success', tealDark: '--token-success', tealLight: '--token-success-soft',
  cream: '--token-bg', logoAccent: '--token-accent',
};

const v = (color: BrandColor) => `var(${brandColorVars[color]})`;

export const colors = {
  navy: { DEFAULT: v('navy'), 700: v('navyDark'), 50: v('navyLight') },
  teal: { DEFAULT: v('teal'), 600: v('tealDark'), 50: v('tealLight') },
  cream: v('cream'), white: 'var(--white)', 'logo-accent': v('logoAccent'),
};
