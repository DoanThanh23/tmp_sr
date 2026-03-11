import { create } from 'zustand';
import { AppSlice, createAppSlice } from './slices/appSlices';
import { HomeSlice, createHomeSlice } from './slices/homeSlices';
import { ThemeSlice, createThemeSlice } from './slices/themeSlices';



export type RootStore = AppSlice & ThemeSlice & HomeSlice;

export const useStore = create<RootStore>((set, get) => ({
    ...createAppSlice(set as any, get as any),
    ...createThemeSlice(set as any, get as any),
    ...createHomeSlice(set as any, get as any),
}));