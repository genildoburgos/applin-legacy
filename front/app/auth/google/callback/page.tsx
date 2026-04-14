'use client';
// exemplo inicial de call back google
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../../../store/authStore';

export default function GoogleCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const completeGoogleLogin = async () => {
      const params = new URLSearchParams(window.location.search);
      const token = params.get('access_token');
      const error = params.get('error');

      if (error || !token) {
        useAuthStore.getState().logout();
        router.replace('/login');
        return;
      }

      try {
        useAuthStore.getState().setAccessToken(token);
        await useAuthStore.getState().fetchMe();
        await useAuthStore.getState().fetchCredits();
        router.replace('/gerar');
      } catch {
        useAuthStore.getState().logout();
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