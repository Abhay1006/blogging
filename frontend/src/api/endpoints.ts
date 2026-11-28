import { api } from './client';
import type { Blog, Comment, LoginResponse, PaginatedBlogs } from '../types';

export interface BlogInput {
  title: string;
  body: string;
  status?: 'draft' | 'published';
  publish_at?: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface SignupInput extends Credentials {
  name: string;
}

export const fetchBlogs = async ({ pageParam }: { pageParam?: string } = {}) => {
  const params: Record<string, string> = {};
  if (pageParam) params.cursor = pageParam;
  return (await api.get<PaginatedBlogs>('/blogs', { params })).data;
};

export const fetchBlog = async (id: string) => (await api.get<Blog>(`/blogs/${id}`)).data;

export const createBlog = async (input: BlogInput) => (await api.post<Blog>('/blogs', input)).data;

export const updateBlog = async (id: string, input: BlogInput) => (await api.put<Blog>(`/blogs/${id}`, input)).data;

export const deleteBlog = async (id: string) => { await api.delete(`/blogs/${id}`); };

export const vote = async (id: string, type: 'like' | 'dislike') => (await api.post<Blog>(`/blogs/${id}/${type}`)).data;

export const fetchComments = async (id: string) => (await api.get<Comment[]>(`/blogs/${id}/comments`)).data;

export const postComment = async (id: string, content: string) =>
  (await api.post<Comment>(`/blogs/${id}/comments`, { content })).data;

export const login = async (credentials: Credentials) => (await api.post<LoginResponse>('/login', credentials)).data;

export const signup = async (input: SignupInput) => {
  await api.post('/signup', input);
};
