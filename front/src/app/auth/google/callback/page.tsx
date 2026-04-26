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
        router.replace('/curriculos/login');
        return;
      }

      const token = params.get('token') || params.get('access_token');

      try {
        const returnTo = window.localStorage.getItem('applin_auth_return_to') || '/curriculos';
        window.localStorage.removeItem('applin_auth_return_to');

        if (token) {
          const session = await authService.establishSession(token);
          if (session.user) {
            useAuthStore.getState().applySession(session);
          } else {
            await useAuthStore.getState().fetchMe();
            await useAuthStore.getState().fetchCredits();
          }
        } else {
          await useAuthStore.getState().fetchMe();
          await useAuthStore.getState().fetchCredits();
        }

        router.replace(returnTo);
      } catch {
        useAuthStore.getState().clearSession();
        router.replace('/curriculos/login');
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
