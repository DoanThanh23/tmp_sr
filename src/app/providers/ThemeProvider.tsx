import React, { createContext, useContext, useMemo } from 'react';
import type { ThemeTokens } from '@bootstrap/bridge/types';
import { defaultLightTheme, defaultDarkTheme } from '../theme/tokens';

type ThemeContextValue = {
  theme: ThemeTokens;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  theme,
  children,
}: {
  theme?: ThemeTokens;
  children: React.ReactNode;
}) {
  const value = useMemo<ThemeContextValue>(() => {
    if (theme) return { theme };
    return { theme: defaultLightTheme };
  }, [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeTokens {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx.theme;
}

/**
 * Returns the correct default theme for a given mode string received from the native host.
 * Use this when the native host passes `mode` but not the full theme token set.
 */
export function getDefaultThemeForMode(mode?: string): ThemeTokens {
  return mode === 'dark' ? defaultDarkTheme : defaultLightTheme;
}