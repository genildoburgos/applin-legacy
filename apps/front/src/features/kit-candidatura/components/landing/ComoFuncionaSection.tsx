'use client';

import Image from 'next/image';

interface FaseCard {
  step: string;
  title: string;
  description: string;
  imageSrc: string;
}

const fases: FaseCard[] = [
  {
    step: '01',
    title: 'Envio dos Dados',
    description: 'Envie seu currículo atual (PDF/DOCX ou texto) e, opcionalmente, o link ou descrição da vaga desejada.',
    imageSrc: '/images/canva/welcome_onboarding_resume.png',
  },
  {
    step: '02',
    title: 'Análise & Formatação ATS',
    description: 'Nosso motor otimiza as palavras-chave e reestrutura a experiência para máxima pontuação nos sistemas de recrutamento.',
    imageSrc: '/images/canva/welcome_onboarding_target_job.png',
  },
  {
    step: '03',
    title: 'Processamento Seguro',
    description: 'Pagamento único e transparente via Pix ou cartão. Garantia de privacidade e proteção completa dos seus dados.',
    imageSrc: '/images/canva/welcome_onboarding_security.png',
  },
  {
    step: '04',
    title: 'Entrega Imediata',
    description: 'Receba seu currículo formatado (PDF e DOCX editável no Word), carta de apresentação e roteiro para entrevistas no e-mail.',
    imageSrc: '/images/canva/welcome_onboarding_control.png',
  },
];

export function ComoFuncionaSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 my-16">
      <div className="mb-10 max-w-3xl">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          Como funciona o processo
        </h2>
        <p className="mt-2 text-sm text-slate-600 md:text-base">
          Etapas diretas e sem complicação para transformar sua apresentação profissional.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        {fases.map((fase) => (
          <article
            key={fase.title}
            className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-md"
          >
            <div>
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-slate-100 bg-slate-50 mb-4">
                <Image
                  src={fase.imageSrc}
                  alt={fase.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                />
              </div>

              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-slate-900 text-base">{fase.title}</h3>
                <span className="text-xs font-bold text-slate-400 font-mono">{fase.step}</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 md:text-sm">{fase.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}


