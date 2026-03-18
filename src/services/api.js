import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const api = axios.create({ baseURL: BASE });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('tt_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export const authAPI = {
  register: (d) => api.post('/auth/register', d),
  login: (d) => api.post('/auth/login', d),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/users/me'),
};

export const channelsAPI = {
  mine: () => api.get('/channels'),
  all: () => api.get('/channels/all'),
  create: (d) => api.post('/channels', d),
  join: (id) => api.post(`/channels/${id}/join`),
  members: (id) => api.get(`/channels/${id}/members`),
};

export const messagesAPI = {
  get: (channelId, params) => api.get(`/messages/channel/${channelId}`, { params }),
};

export const tasksAPI = {
  get: (channelId) => api.get(`/tasks/channel/${channelId}`),
  create: (d) => api.post('/tasks', d),
  update: (id, d) => api.patch(`/tasks/${id}`, d),
  delete: (id) => api.delete(`/tasks/${id}`),
};

export const usersAPI = {
  all: () => api.get('/users'),
  get: (id) => api.get(`/users/${id}`),
  updateMe: (d) => api.patch('/users/me', d),
};

export const dmAPI = {
  get: (userId) => api.get(`/dm/${userId}`),
  unread: () => api.get('/dm/unread/counts'),
};

export const friendsAPI = {
  list: () => api.get('/friends'),
  pending: () => api.get('/friends/pending'),
  status: (userId) => api.get(`/friends/status/${userId}`),
  request: (userId) => api.post(`/friends/request/${userId}`),
  respond: (id, status) => api.patch(`/friends/${id}`, { status }),
  remove: (userId) => api.delete(`/friends/${userId}`),
};

export default api;
