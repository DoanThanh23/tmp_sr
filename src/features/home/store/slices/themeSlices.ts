import { ThemeTokens } from '../../../../bootstrap/bridge/types';
import type { SetState, GetState } from '../types';

export type ThemeSlice = {
  theme: ThemeTokens | null;
  setTheme: (t: ThemeTokens) => void;
};

export function createThemeSlice(set: SetState<any>, _get: GetState<any>): ThemeSlice {
  return {
    theme: null,
    setTheme: (t) => set({ theme: t }),
  };
}