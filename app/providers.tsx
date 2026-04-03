'use client';

import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { useAuthStore } from '@/store/auth.store';
import axios from 'axios';

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // 1. Rehydrate persisted user from localStorage
    useAuthStore.persist.rehydrate();

    // 2. Restore access token via refresh cookie (silent refresh on boot)
    const hasChatSession = document.cookie.includes('chat-session');
    if (hasChatSession) {
      axios
        .post(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
          {},
          { withCredentials: true },
        )
        .then((res) => {
          useAuthStore.getState().setAccessToken(res.data.accessToken);
        })
        .catch(() => {
          // Refresh token expired — clear session cookie
          document.cookie = 'chat-session=; path=/; max-age=0';
          useAuthStore.getState().clearAuth();
        });
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
