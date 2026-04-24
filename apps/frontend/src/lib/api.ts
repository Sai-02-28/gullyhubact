import axios from 'axios';
import Cookies from 'js-cookie';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = Cookies.get('gh_token') || (typeof window !== 'undefined' ? localStorage.getItem('gh_token') : null);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      if (!window.location.pathname.includes('/auth')) {
        Cookies.remove('gh_token'); localStorage.removeItem('gh_token'); localStorage.removeItem('gh_user');
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(err);
  },
);

export const authApi = {
  login: (e: string, p: string) => apiClient.post('/auth/login', { email: e, password: p }).then(r => r.data),
  register: (data: any) => apiClient.post('/auth/register', data).then(r => r.data),
  me: () => apiClient.get('/auth/me').then(r => r.data),
};

export const dashboardApi = { get: () => apiClient.get('/dashboard').then(r => r.data) };

export const manufacturersApi = {
  getAll: (p?: any) => apiClient.get('/manufacturers', { params: p }).then(r => r.data),
  getOne: (id: string) => apiClient.get(`/manufacturers/${id}`).then(r => r.data),
  getStatusCounts: () => apiClient.get('/manufacturers/status-counts').then(r => r.data),
  approve: (id: string) => apiClient.patch(`/manufacturers/${id}/approve`).then(r => r.data),
  reject: (id: string, reason?: string) => apiClient.patch(`/manufacturers/${id}/reject`, { reason }).then(r => r.data),
  create: (data: any) => apiClient.post('/manufacturers', data).then(r => r.data),
  update: (id: string, data: any) => apiClient.patch(`/manufacturers/${id}`, data).then(r => r.data),
};

export const enquiriesApi = {
  getAll: (p?: any) => apiClient.get('/enquiries', { params: p }).then(r => r.data),
  getOne: (id: string) => apiClient.get(`/enquiries/${id}`).then(r => r.data),
  getStatusCounts: () => apiClient.get('/enquiries/status-counts').then(r => r.data),
  // STEP 1: Hero form - creates draft, returns {id, enquiryNumber, draft}
  createDraft: (data: any) => apiClient.post('/enquiries', data).then(r => r.data),
  // STEP 2: Full form - completes draft, runs matching
  complete: (id: string, data: any) => apiClient.patch(`/enquiries/${id}/complete`, data).then(r => r.data),
  updateStatus: (id: string, status: string) => apiClient.patch(`/enquiries/${id}/status`, { status }).then(r => r.data),
};

export const industriesApi = {
  getAll: () => apiClient.get('/industries').then(r => r.data),
  create: (name: string) => apiClient.post('/industries', { name }).then(r => r.data),
  update: (id: string, name: string) => apiClient.patch(`/industries/${id}`, { name }).then(r => r.data),
  remove: (id: string) => apiClient.delete(`/industries/${id}`).then(r => r.data),
};

export const categoriesApi = {
  getAll: (industryId?: string) => apiClient.get('/categories', { params: { industryId } }).then(r => r.data),
  create: (data: any) => apiClient.post('/categories', data).then(r => r.data),
  update: (id: string, data: any) => apiClient.patch(`/categories/${id}`, data).then(r => r.data),
  remove: (id: string) => apiClient.delete(`/categories/${id}`).then(r => r.data),
};

export const capabilitiesApi = {
  getAll: (categoryId?: string) => apiClient.get('/capabilities', { params: { categoryId } }).then(r => r.data),
  create: (data: any) => apiClient.post('/capabilities', data).then(r => r.data),
  update: (id: string, data: any) => apiClient.patch(`/capabilities/${id}`, data).then(r => r.data),
  remove: (id: string) => apiClient.delete(`/capabilities/${id}`).then(r => r.data),
};

export const notificationsApi = {
  getAll: () => apiClient.get('/notifications').then(r => r.data),
  getUnreadCount: () => apiClient.get('/notifications/unread-count').then(r => r.data),
  markRead: (id: string) => apiClient.patch(`/notifications/${id}/read`).then(r => r.data),
  markAllRead: () => apiClient.patch('/notifications/read-all').then(r => r.data),
};

export const usersApi = {
  updateProfile: (data: any) => apiClient.patch('/users/me/profile', data).then(r => r.data),
  updatePassword: (data: any) => apiClient.patch('/users/me/password', data).then(r => r.data),
};

export const quotesApi = {
  getAll: (p?: any) => apiClient.get('/quotes', { params: p }).then(r => r.data),
  getOne: (id: string) => apiClient.get(`/quotes/${id}`).then(r => r.data),
  create: (data: any) => apiClient.post('/quotes', data).then(r => r.data),
  updateStatus: (id: string, status: string) => apiClient.patch(`/quotes/${id}/status`, { status }).then(r => r.data),
};

export const messagesApi = {
  getConversations: () => apiClient.get('/messages/conversations').then(r => r.data),
  getConversation: (id: string) => apiClient.get(`/messages/conversations/${id}`).then(r => r.data),
  createConversation: (data: any) => apiClient.post('/messages/conversations', data).then(r => r.data),
  getMessages: (convId: string) => apiClient.get(`/messages/conversations/${convId}/messages`).then(r => r.data),
  sendMessage: (convId: string, content: string) => apiClient.post(`/messages/conversations/${convId}/messages`, { content }).then(r => r.data),
};

export const ticketsApi = {
  getAll: (p?: any) => apiClient.get('/tickets', { params: p }).then(r => r.data),
  getOne: (id: string) => apiClient.get(`/tickets/${id}`).then(r => r.data),
  create: (data: any) => apiClient.post('/tickets', data).then(r => r.data),
  updateStatus: (id: string, status: string) => apiClient.patch(`/tickets/${id}/status`, { status }).then(r => r.data),
  respond: (id: string, message: string) => apiClient.post(`/tickets/${id}/respond`, { message }).then(r => r.data),
};

export const shipmentsApi = {
  getAll: () => apiClient.get('/shipments').then(r => r.data),
  getOne: (id: string) => apiClient.get(`/shipments/${id}`).then(r => r.data),
  create: (data: any) => apiClient.post('/shipments', data).then(r => r.data),
};

export const auditLogsApi = {
  getAll: (p?: any) => apiClient.get('/audit-logs', { params: p }).then(r => r.data),
};

export const buyerProfileApi = {
  getProfile: () => apiClient.get('/buyer-profile').then(r => r.data),
  updateProfile: (data: any) => apiClient.patch('/buyer-profile', data).then(r => r.data),
  getNotifSettings: () => apiClient.get('/buyer-profile/notification-settings').then(r => r.data),
  updateNotifSettings: (data: any) => apiClient.patch('/buyer-profile/notification-settings', data).then(r => r.data),
};

export const adminUsersApi = {
  getAll: (p?: any) => apiClient.get('/users', { params: p }).then(r => r.data),
  updateRole: (id: string, role: string) => apiClient.patch(`/users/${id}/role`, { role }).then(r => r.data),
};
