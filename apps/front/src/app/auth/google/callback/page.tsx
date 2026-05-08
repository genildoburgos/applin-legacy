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
        router.replace('/');
        return;
      }

      const token = params.get('token') || params.get('access_token');

      try {
        const returnTo = window.localStorage.getItem('applin_auth_return_to') || '/app';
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
        router.replace('/');
      }
    };

    void completeGoogleLogin();
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-2xl border border-border/60 bg-card p-8 text-center shadow-soft">
        <p className="text-sm font-medium text-muted-foreground">Concluindo login com Google...</p>
      </div>
    </div>
  );
}
