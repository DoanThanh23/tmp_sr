import type { SetState, GetState } from '../types';

export type AppSlice = {
  isBootstrapped: boolean;
  setBootstrapped: (v: boolean) => void;

  /** True when bridge.accessToken is present (user is logged in to the host app) */
  isLoggedIn: boolean;
  setLoggedIn: (v: boolean) => void;
};

export function createAppSlice(set: SetState<any>, _get: GetState<any>): AppSlice {
  return {
    isBootstrapped: false,
    setBootstrapped: (v) => set({ isBootstrapped: v }),

    isLoggedIn: false,
    setLoggedIn: (v) => set({ isLoggedIn: v }),
  };
}