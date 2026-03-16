import { ThemeTokens } from "../../bootstrap/bridge/types";

export const defaultLightTheme: ThemeTokens = {
  mode: 'light',
  colors: {
    background: '#ffffff',
    surface: '#f9fafb',
    text: '#0f172a',
    mutedText: '#64748b',

    primary: '#2563eb',
    primaryText: '#ffffff',

    border: '#e2e8f0',
    danger: '#ef4444',
    warning: '#f59e0b',
    success: '#22c55e',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 6,
    md: 10,
    lg: 14,
    xl: 18,
  },
  typography: {
    fontFamily: undefined,
    fontSize: { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, xxl: 28 },
    lineHeight: { sm: 18, md: 22, lg: 26 },
    fontWeight: { regular: '400', medium: '500', semibold: '600', bold: '700' },
  },
};

export const defaultDarkTheme: ThemeTokens = {
  mode: 'dark',
  colors: {
    background: '#0f172a',
    surface: '#1e293b',
    text: '#f1f5f9',
    mutedText: '#94a3b8',

    primary: '#3b82f6',
    primaryText: '#ffffff',

    border: '#334155',
    danger: '#f87171',
    warning: '#fbbf24',
    success: '#4ade80',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 6,
    md: 10,
    lg: 14,
    xl: 18,
  },
  typography: {
    fontFamily: undefined,
    fontSize: { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, xxl: 28 },
    lineHeight: { sm: 18, md: 22, lg: 26 },
    fontWeight: { regular: '400', medium: '500', semibold: '600', bold: '700' },
  },
};