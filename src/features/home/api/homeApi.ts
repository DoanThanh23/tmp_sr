import type { AxiosInstance } from 'axios';
import type { Post } from '../types';

export async function fetchPosts(http: AxiosInstance): Promise<Post[]> {
  const res = await http.get<Post[]>('/posts');
  return res.data;
}