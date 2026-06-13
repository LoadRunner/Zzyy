import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export interface User {
  id: string;
  username: string;
  email: string;
}

export interface GameMeta {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  userId: string;
  score: number;
  playedAt: string;
}

export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    api.post<{ accessToken: string; user: User }>('/auth/register', data),
  login: (data: { username: string; password: string }) =>
    api.post<{ accessToken: string; user: User }>('/auth/login', data),
  resetPassword: (data: { username: string; email: string; newPassword: string }) =>
    api.post<{ message: string }>('/auth/reset-password', data),
  me: () => api.get<User>('/auth/me'),
};

export const gamesApi = {
  list: () => api.get<GameMeta[]>('/games'),
  get: (id: string) => api.get<GameMeta>(`/games/${id}`),
};

export const scoresApi = {
  submit: (gameId: string, score: number) =>
    api.post('/scores', { gameId, score }),
  leaderboard: (gameId: string) =>
    api.get<LeaderboardEntry[]>(`/scores/leaderboard/${gameId}`),
  myBest: () => api.get<Record<string, number>>('/scores/me'),
};

export default api;
