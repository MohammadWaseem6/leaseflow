import { apiFetch, setToken, clearToken } from './client';
import type { AuthResponse, User } from '../types';

export const register = (data: {
    email: string;
    name: string;
    password: string;
}) =>
    apiFetch<User>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
    });

export const login = async (email: string, password: string) => {
    const body = new URLSearchParams();
    body.append('username', email);
    body.append('password', password);

    const res = await fetch(
        `${import.meta.env.VITE_API_URL ?? 'http://localhost:8000'}/auth/login`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body,
        },
    );

    if (!res.ok) {
        throw new Error('Invalid email or password');
    }

    const data = (await res.json()) as AuthResponse;
    setToken(data.access_token);
    return data;
};
export const getMe = () => apiFetch<User>('/auth/me')
export const logout = () => {
    clearToken();
};
export const updateMe = (data: { name: string; email: string; avatar_url: string | null }) =>
  apiFetch<User>('/auth/me', {
    method: 'PUT',
    body: JSON.stringify(data),
  })