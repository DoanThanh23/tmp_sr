import React, { createContext, useContext, useMemo } from 'react';
import type { ThemeTokens } from '../../bootstrap/bridge/types';
import { defaultLightTheme } from '../theme/tokens';

type ThemeContextValue = {
  theme: ThemeTokens;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ theme, children }: { theme?: ThemeTokens; children: React.ReactNode }) {
  const value = useMemo<ThemeContextValue>(() => {
    return { theme: theme ?? defaultLightTheme };
  }, [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeTokens {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx.theme;
}