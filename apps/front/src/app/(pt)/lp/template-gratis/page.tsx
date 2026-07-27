import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  title: 'Template de Currículo Grátis Otimizado para ATS | Applin',
  description:
    'Baixe grátis o modelo de currículo que os robôs de RH (ATS) conseguem ler. Formato Word editável, estrutura simples e fontes otimizadas para triagem automática.',
  alternates: {
    canonical: '/lp/template-gratis',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Template de Currículo Grátis Otimizado para ATS | Applin',
    description:
      'Esqueça os modelos bonitos do Canva. 70% dos currículos são descartados por formatação. Baixe o template ATS-safe grátis.',
    url: '/lp/template-gratis',
    type: 'website',
    siteName: 'Applin',
    locale: 'pt_BR',
  },
};

export default function TemplateGratisPage() {
  return <LpPageClient variant="template-gratis" />;
}
