'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { AppSidebar } from '@/components/layout/AppSidebar';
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

        // Welcome modal logic
        if (currentUser && currentUser.isEmailConfirmed !== false) {
          const key = `applin_welcome_seen_${currentUser.id}`;
          const alreadySeen = window.localStorage.getItem(key) === '1';
          if (!alreadySeen) {
            setShowWelcomeModal(true);
          }
        }

        // If user is authenticated but we have auth action, clean up the URL
        if (authAction) {
          const newParams = new URLSearchParams(window.location.search);
          newParams.delete('auth');
          const query = newParams.toString();
          router.replace(`/app${query ? `?${query}` : ''}`);
        }
      } catch {
        // Not authenticated
        let target = '/';
        if (authAction === 'signup') {
          target = '/cadastro';
        }
        
        // Save return URL with all current params (like state=GENERATING)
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
    <div className="flex min-h-dvh bg-background">
      <Suspense fallback={null}>
        <CheckoutHandler />
      </Suspense>
      <WelcomeModal
        open={showWelcomeModal}
        nome={user?.nome}
        onContinue={handleWelcomeModalContinue}
      />
      <Suspense fallback={<div className="hidden border-r border-border bg-card md:block md:w-64" />}>
        <AppSidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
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
