import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from './token-storage';
import {
  AdminStats,
  AdminUser,
  CreateTodoPayload,
  PaginatedResponse,
  Todo,
  TodoQueryParams,
  TodoStats,
  UpdateTodoPayload,
} from '@/types/todo';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const { data } = await axios.post<{
      access_token: string;
      refresh_token?: string;
    }>(`${API_URL}/auth/refresh`, { refresh_token: refreshToken });

    setTokens(data.access_token, data.refresh_token);
    return data.access_token;
  } catch {
    return null;
  }
}

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableConfig | undefined;

    if (
      typeof window !== 'undefined' &&
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      const requestUrl = originalRequest.url || '';
      const isAuthEndpoint =
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/register') ||
        requestUrl.includes('/auth/refresh');

      if (!isAuthEndpoint) {
        originalRequest._retry = true;

        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }

        const newToken = await refreshPromise;
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }

        clearTokens();
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  },
);

export const logoutApi = async () => {
  await api.post('/auth/logout');
};

export const getTodos = async (
  params: TodoQueryParams = {},
): Promise<PaginatedResponse<Todo>> => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && v !== '',
    ),
  );
  const response = await api.get<PaginatedResponse<Todo>>('/todos', {
    params: cleanParams,
  });
  return response.data;
};

export const getTodoStats = async (): Promise<TodoStats> => {
  const response = await api.get<TodoStats>('/todos/stats');
  return response.data;
};

export const createTodo = async (payload: CreateTodoPayload): Promise<Todo> => {
  const response = await api.post<Todo>('/todos', payload);
  return response.data;
};

export const updateTodo = async (
  id: number,
  updates: UpdateTodoPayload,
): Promise<Todo> => {
  const response = await api.patch<Todo>(`/todos/${id}`, updates);
  return response.data;
};

export const deleteTodo = async (id: number): Promise<void> => {
  await api.delete(`/todos/${id}`);
};

export const getUsers = async (params: {
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResponse<AdminUser>> => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && v !== '',
    ),
  );
  const response = await api.get<PaginatedResponse<AdminUser>>('/users', {
    params: cleanParams,
  });
  return response.data;
};

export const getAdminStats = async (): Promise<AdminStats> => {
  const response = await api.get<AdminStats>('/users/stats');
  return response.data;
};

export const updateUserStatus = async (
  id: number,
  isActive: boolean,
): Promise<AdminUser> => {
  const response = await api.patch<AdminUser>(`/users/${id}/status`, {
    isActive,
  });
  return response.data;
};

export const updateUserRole = async (
  id: number,
  role: 'user' | 'admin',
): Promise<AdminUser> => {
  const response = await api.patch<AdminUser>(`/users/${id}/role`, { role });
  return response.data;
};
