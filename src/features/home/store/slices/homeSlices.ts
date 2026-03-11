import type { AxiosInstance } from 'axios';
import { normalizeApiError } from '../../../../core/api/error';
import { fetchPosts } from '../../api/homeApi';
import { Post } from '../../types';
import { SetState, GetState } from '../types';

export type HomeSlice = {
  posts: Post[];
  postsLoading: boolean;
  postsError: string | null;

  loadPosts: (http: AxiosInstance) => Promise<void>;
  clearPostsError: () => void;
};

export function createHomeSlice(set: SetState<any>, get: GetState<any>): HomeSlice {
  return {
    posts: [],
    postsLoading: false,
    postsError: null,

    clearPostsError: () => set({ postsError: null }),

    loadPosts: async (http: AxiosInstance) => {
      // Prevent duplicate loads if you want:
      if (get().postsLoading) return;

      set({ postsLoading: true, postsError: null });

      try {
        const posts = await fetchPosts(http);
        set({ posts: posts.slice(0, 30) });
      } catch (e) {
        const err = normalizeApiError(e);
        set({ postsError: `${err.message}${err.status ? ` (status ${err.status})` : ''}` });
      } finally {
        set({ postsLoading: false });
      }
    },
  };
}