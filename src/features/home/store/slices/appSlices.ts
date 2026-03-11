import type { SetState, GetState } from '../types';

export type AppSlice = {
  isBootstrapped: boolean;
  setBootstrapped: (v: boolean) => void;
};

export function createAppSlice(set: SetState<any>, _get: GetState<any>): AppSlice {
  return {
    isBootstrapped: false,
    setBootstrapped: (v) => set({ isBootstrapped: v }),
  };
}