import type {
  AdminDashboardResponse,
  AuthResponse,
  Feedback,
  FeedbackPayload,
  Subject,
  SubjectPayload,
  Term,
  TermPayload,
  User,
  UserPayload,
} from '../types';

const API_BASE_URL = import.meta.env.PROD
  ? '/api'
  : (import.meta.env.VITE_API_URL || 'http://localhost:5000/api');
const TOKEN_KEY = 'student_feedback_token';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data as T;
}

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    registerStudent: (payload: { name: string; email: string; password: string; department: string }) =>
      request<AuthResponse>('/auth/register/student', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    me: () => request<{ user: User }>('/auth/me'),
  },
  users: {
    list: () => request<User[]>('/users'),
    create: (payload: UserPayload) => request<User>('/users', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id: string, payload: UserPayload) =>
      request<User>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    delete: (id: string) => request<void>(`/users/${id}`, { method: 'DELETE' }),
  },
  terms: {
    list: (activeOnly = false) => request<Term[]>(`/terms${activeOnly ? '?active=true' : ''}`),
    create: (payload: TermPayload) => request<Term>('/terms', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id: string, payload: TermPayload) =>
      request<Term>(`/terms/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    delete: (id: string) => request<void>(`/terms/${id}`, { method: 'DELETE' }),
  },
  subjects: {
    list: () => request<Subject[]>('/subjects'),
    create: (payload: SubjectPayload) =>
      request<Subject>('/subjects', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id: string, payload: SubjectPayload) =>
      request<Subject>(`/subjects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    delete: (id: string) => request<void>(`/subjects/${id}`, { method: 'DELETE' }),
  },
  feedbacks: {
    create: (payload: FeedbackPayload) =>
      request<Feedback>('/feedbacks', { method: 'POST', body: JSON.stringify(payload) }),
    mine: () => request<Feedback[]>('/feedbacks/mine'),
    faculty: () => request<Feedback[]>('/feedbacks/faculty'),
    list: () => request<Feedback[]>('/feedbacks'),
    delete: (id: string) => request<void>(`/feedbacks/${id}`, { method: 'DELETE' }),
    exportAdmin: () => request<any[]>('/feedbacks/export/admin'),
    exportFacultyPerformance: () => request<any[]>('/feedbacks/export/faculty-performance'),
  },
  dashboards: {
    admin: () => request<AdminDashboardResponse>('/dashboard/admin'),
    faculty: () =>
      request<{ subjects: Subject[]; feedbacks: Feedback[]; terms: Term[] }>('/dashboard/faculty'),
  },
};