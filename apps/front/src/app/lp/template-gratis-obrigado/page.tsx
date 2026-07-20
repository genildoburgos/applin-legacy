import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  title: 'Template Enviado | Applin',
  description: 'Confirmação de envio do template grátis de currículo ATS.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function TemplateGratisObrigadoPage() {
  return <LpPageClient variant="template-gratis-obrigado" />;
}
