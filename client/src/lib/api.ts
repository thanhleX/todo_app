import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const getTodos = async () => {
    const response = await api.get('/todos');
    return response.data;
};

export const createTodo = async (title: string) => {
    const response = await api.post('/todos', { title });
    return response.data;
};

export const updateTodo = async (id: number, updates: { title?: string; isCompleted?: boolean }) => {
    const response = await api.patch(`/todos/${id}`, updates);
    return response.data;
};

export const deleteTodo = async (id: number) => {
    const response = await api.delete(`/todos/${id}`);
    return response.data;
};
