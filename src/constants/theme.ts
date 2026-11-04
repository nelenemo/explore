import { Platform, TextStyle } from 'react-native';

export const colors = {
  primary: '#0F766E',
  primaryDark: '#115E59',
  primarySoft: '#CCFBF1',
  star: '#F59E0B',
  accent: '#E11D48',
  background: '#F7F7F5',
  surface: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  overlay: 'rgba(15, 23, 42, 0.45)',
  white: '#FFFFFF',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

// Radius constants
export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

const fontFamily = Platform.select({
  ios: 'System',
  web: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export const typography = {
  largeTitle: { fontFamily, fontSize: 32, fontWeight: '700', letterSpacing: 0.2 },
  title: { fontFamily, fontSize: 24, fontWeight: '700' },
  headline: { fontFamily, fontSize: 18, fontWeight: '600' },
  body: { fontFamily, fontSize: 16, fontWeight: '400', lineHeight: 24 },
  subhead: { fontFamily, fontSize: 15, fontWeight: '500' },
  caption: { fontFamily, fontSize: 13, fontWeight: '500' },
} satisfies Record<string, TextStyle>;

export const shadow = Platform.select({
  web: { boxShadow: '0 6px 20px rgba(15, 23, 42, 0.08)' },
  default: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
});

/** Minimum touch target recommended by Apple's Human Interface Guidelines. */
export const MIN_TOUCH_TARGET = 44;

/** Max content width so wide browser windows keep a phone-like layout. */
export const MAX_CONTENT_WIDTH = 600;
