import type { Metadata } from 'next';
import RelatedBlogPosts from '@/components/blog/RelatedBlogPosts';
import RelatedResumeGuides from '@/components/seo/RelatedResumeGuides';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  title: 'Adapte seu Currículo para a Gupy com IA | Applin',
  description:
    'Aumente seu Match na Gupy reescrevendo suas experiências com as palavras-chave exatas da vaga. Teste o seu Score ATS gratuitamente.',
  alternates: {
    canonical: '/curriculo-ats-gupy',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Adapte seu Currículo para a Gupy com IA | Applin',
    description:
      'Aumente seu Match na Gupy reescrevendo suas experiências com as palavras-chave exatas da vaga. Teste o seu Score ATS gratuitamente.',
    url: '/curriculo-ats-gupy',
    type: 'website',
    siteName: 'Applin',
    locale: 'pt_BR',
  },
};

export default function GupyPage() {
  return (
    <LpPageClient variant="gupy">
      <RelatedResumeGuides currentPath="/curriculo-ats-gupy" />
      <RelatedBlogPosts contextPath="/curriculo-ats-gupy" heading="Guias do blog sobre currículo ATS" />
    </LpPageClient>
  );
}
