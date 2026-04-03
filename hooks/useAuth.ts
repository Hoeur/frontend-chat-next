'use client';

import { useAuthStore } from '@/store/auth.store';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import { LoginFormValues, RegisterFormValues } from '@/lib/validators/auth.schema';
import { AuthResponse } from '@/types/api.types';

export function useAuth() {
  const { user, accessToken, setAuth, clearAuth } = useAuthStore();
  const router = useRouter();

  const login = async (data: LoginFormValues) => {
    const res = await api.post<AuthResponse>('/auth/login', data);
    setAuth(res.data.user, res.data.accessToken);
    // Set a client-readable session indicator for middleware
    document.cookie = 'chat-session=1; path=/; max-age=604800; samesite=lax';
    router.push('/chat');
  };

  const register = async (data: RegisterFormValues) => {
    const res = await api.post<AuthResponse>('/auth/register', data);
    setAuth(res.data.user, res.data.accessToken);
    document.cookie = 'chat-session=1; path=/; max-age=604800; samesite=lax';
    router.push('/chat');
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearAuth();
      document.cookie = 'chat-session=; path=/; max-age=0';
      router.push('/login');
    }
  };

  return { user, accessToken, isAuthenticated: !!user, login, register, logout };
}
