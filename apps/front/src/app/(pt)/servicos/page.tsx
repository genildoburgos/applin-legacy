import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import ServicesForm from '@/components/services/ServicesForm';

export const metadata: Metadata = {
  title: 'Serviços para seu currículo | Applin',
  description: 'Envie seus dados, escolha o serviço ideal e receba seus materiais profissionais por e-mail.',
  robots: { index: false, follow: true },
};

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border/60 bg-card">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Voltar para a Applin">
            <Logo variant="applin" locale="pt" className="h-8 w-auto text-foreground" />
          </Link>
          <Link href="/app" className="text-xs font-semibold text-muted-foreground transition hover:text-foreground">
            Acessar meus materiais
          </Link>
        </div>
      </header>
      <ServicesForm />
    </main>
  );
}
