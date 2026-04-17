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
      const error = params.get('error');

      if (error) {
        useAuthStore.getState().logout();
        router.replace('/login');
        return;
      }

      try {
        // Clear stale Bearer token to force cookie-based session after OAuth callback.
        useAuthStore.getState().setAccessToken(null);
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
