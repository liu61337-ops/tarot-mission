import '@/global.css';

import { Platform } from 'react-native';

/** Dark mystic palette: deep night blue/purple with gold accents. */
export const Colors = {
  background: '#0E0B1F',
  surface: '#1A1533',
  surfaceHigh: '#262046',
  border: '#3A3263',
  gold: '#D9B45A',
  goldSoft: '#8A7440',
  text: '#F3ECDD',
  muted: '#A59DBF',
  danger: '#E58A8A',
  success: '#8FD1A8',
} as const;

export const Fonts = Platform.select({
  ios: { sans: 'system-ui', serif: 'ui-serif', mono: 'ui-monospace' },
  web: { sans: 'var(--font-display)', serif: 'var(--font-serif)', mono: 'var(--font-mono)' },
  default: { sans: 'normal', serif: 'serif', mono: 'monospace' },
});

/** Detail screens: a centred column that stops growing at a comfortable reading width. */
export const Column = { width: '100%', maxWidth: 640, alignSelf: 'center' } as const;

export const Spacing = {
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
} as const;
