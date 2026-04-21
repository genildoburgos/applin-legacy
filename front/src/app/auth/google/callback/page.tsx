'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '../../../../store/authStore';

export default function GoogleCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const completeGoogleLogin = async () => {
      const params = new URLSearchParams(window.location.search);
      const oauthError = params.get('error');

      if (oauthError) {
        useAuthStore.getState().clearSession();
        router.replace('/login');
        return;
      }

      const token = params.get('token') || params.get('access_token');

      try {
        if (token) {
          await authService.establishSession(token);
        }

        await useAuthStore.getState().fetchMe();
        await useAuthStore.getState().fetchCredits();
        router.replace('/gerar');
      } catch {
        useAuthStore.getState().clearSession();
        router.replace('/login');
      }
    };

    void completeGoogleLogin();
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>Concluindo login com Google...</p>
    </div>
  );
}
