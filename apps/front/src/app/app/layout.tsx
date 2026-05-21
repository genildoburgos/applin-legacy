'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { AppHeader } from '@/components/layout/AppHeader';
import { WelcomeModal } from '@/components/app/WelcomeModal';

import { useCheckoutReturn } from '@/hooks/useCheckoutReturn';

function CheckoutHandler() {
  useCheckoutReturn();
  return null;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);

  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);

    const init = async () => {
      const searchParams = new URLSearchParams(window.location.search);
      const authAction = searchParams.get('auth');

      try {
        let currentUser = user;
        if (!user) {
          await fetchMe();
          await fetchCredits();
          currentUser = useAuthStore.getState().user;
        }

        if (currentUser && currentUser.isEmailConfirmed === false) {
          router.push('/cadastro');
          return;
        }

        if (currentUser && currentUser.isEmailConfirmed !== false) {
          const key = `applin_welcome_seen_${currentUser.id}`;
          const alreadySeen = window.localStorage.getItem(key) === '1';
          if (!alreadySeen) {
            setShowWelcomeModal(true);
          }
        }

        if (authAction) {
          const newParams = new URLSearchParams(window.location.search);
          newParams.delete('auth');
          const query = newParams.toString();
          router.replace(`/app${query ? `?${query}` : ''}`);
        }
      } catch {
        let target = '/';
        if (authAction === 'signup') {
          target = '/cadastro';
        }

        const returnTo = window.location.pathname + window.location.search;
        window.localStorage.setItem('applin_auth_return_to', returnTo);

        router.push(target);
      }
    };

    init();
  }, [user, fetchMe, fetchCredits, router]);

  const handleWelcomeModalContinue = (dontShowAgain: boolean) => {
    if (user && dontShowAgain) {
      window.localStorage.setItem(`applin_welcome_seen_${user.id}`, '1');
    }
    setShowWelcomeModal(false);
  };

  if (!isMounted) return null;

  if (!user && isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="app-shell-wah relative flex min-h-dvh bg-background">
      <div className="pointer-events-none fixed left-[-8rem] top-[18%] z-0 h-80 w-80 rounded-full bg-primary/10 blur-[120px] dark:bg-primary/22" />
      <div className="pointer-events-none fixed right-[-7rem] top-[8%] z-0 h-80 w-80 rounded-full bg-accent-cyan/10 blur-[120px] dark:bg-accent-cyan/18" />
      <div className="pointer-events-none fixed bottom-[-9rem] right-[22%] z-0 h-72 w-72 rounded-full bg-accent/8 blur-[130px] dark:bg-accent/14" />
      <Suspense fallback={null}>
        <CheckoutHandler />
      </Suspense>
      <WelcomeModal
        open={showWelcomeModal}
        nome={user?.nome}
        onContinue={handleWelcomeModalContinue}
      />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
          <Suspense fallback={
            <div className="flex h-full items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />
            </div>
          }>
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  );
}
