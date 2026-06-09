import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

export type LpSection = 
  | 'socialProof' 
  | 'dor' 
  | 'comoFunciona' 
  | 'analysisPreview' 
  | 'value' 
  | 'testimonials' 
  | 'pricing' 
  | 'faq';

export interface LpHeroContent {
  badge: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  trustLine: string;
  bullets: string[];
}

export interface LandingPageConfig {
  slug: string;
  hero: LpHeroContent;
  sections: LpSection[];
}

export const landingPagesRegistry: Record<string, LandingPageConfig> = {
  // LPs Atuais
  instagram: {
    slug: 'instagram',
    hero: {
      badge: '📲 Viu no Instagram?',
      headline: 'Seu currículo pode estar travando suas entrevistas.',
      subheadline: 'Cole a vaga, envie seu currículo e a IA adapta tudo em menos de 3 minutos — com score ATS, palavras-chave e PDF profissional. Grátis para testar.',
      ctaLabel: 'Testar grátis agora',
      trustLine: `Preview e análise gratuitos. Pague apenas ${MICRO_SAAS_PRICE_LABEL} se gostar.`,
      bullets: [
        'Score ATS grátis antes de pagar',
        'Sem cadastro ou senha',
        'PDF + DOCX no seu e-mail',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'analysisPreview', 'value', 'testimonials', 'pricing', 'faq'],
  },
  whatsapp: {
    slug: 'whatsapp',
    hero: {
      badge: '💬 Recebeu esse link?',
      headline: 'Currículo pronto para essa vaga. Sem cadastro.',
      subheadline: 'Envie seu currículo, cole a descrição da vaga e receba uma versão adaptada em minutos. Veja o resultado antes de pagar qualquer coisa.',
      ctaLabel: 'Adaptar meu currículo',
      trustLine: `Grátis para testar. ${MICRO_SAAS_PRICE_LABEL} para baixar PDF + DOCX.`,
      bullets: [
        'Resultado em menos de 3 minutos',
        'Pague só se gostar do resultado',
        'Sem assinatura ou mensalidade',
      ],
    },
    sections: ['comoFunciona', 'analysisPreview', 'value', 'pricing', 'faq'],
  },
  google: {
    slug: 'google',
    hero: {
      badge: '🎯 Currículo otimizado para ATS',
      headline: 'Score ATS grátis. Download por R$ 9,90.',
      subheadline: 'A IA analisa a vaga, identifica palavras-chave críticas e adapta seu currículo para passar na triagem automática (ATS). Veja o score completo antes de pagar.',
      ctaLabel: 'Ver meu Score ATS grátis',
      trustLine: `Preview 100% gratuito. Pague ${MICRO_SAAS_PRICE_LABEL} apenas para baixar.`,
      bullets: [
        'Score ATS com detalhes completos',
        'Pagamento único, sem assinatura',
        'Entrega por e-mail em minutos',
      ],
    },
    sections: ['socialProof', 'comoFunciona', 'analysisPreview', 'value', 'testimonials', 'pricing', 'faq'],
  },

  // Novas LPs de Tráfego
  facebook: {
    slug: 'facebook',
    hero: {
      badge: '🔒 Seguro e Garantido',
      headline: 'Chega de ser ignorado pelo RH. Adapte seu currículo.',
      subheadline: 'Seu currículo antigo não passa nos robôs modernos. Nossa Inteligência Artificial reescreve seu currículo para a vaga exata que você quer. Pague só se gostar.',
      ctaLabel: 'Refazer meu currículo agora',
      trustLine: `Satisfação garantida ou seu dinheiro de volta. Apenas ${MICRO_SAAS_PRICE_LABEL}.`,
      bullets: [
        'Garantia incondicional de 7 dias',
        'Pagamento seguro via Mercado Pago',
        'Sem assinaturas ou surpresas',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'analysisPreview', 'value', 'testimonials', 'pricing', 'faq'],
  },
  reddit: {
    slug: 'reddit',
    hero: {
      badge: '⚡ Bypass ATS Bots',
      headline: 'Otimize seu CV contra sistemas ATS burros.',
      subheadline: 'Suba o PDF, cole a Job Description e a IA injeta as keywords corretas com o contexto ideal para furar o bloqueio dos ATS. Preview grátis.',
      ctaLabel: 'Hackear meu CV',
      trustLine: `No bullshit. Você testa de graça e paga ${MICRO_SAAS_PRICE_LABEL} no download.`,
      bullets: [
        'Keyword injection automatizada',
        'Preview HTML imediato sem login',
        'Exportação limpa em PDF e DOCX',
      ],
    },
    sections: ['comoFunciona', 'analysisPreview', 'value', 'pricing', 'faq'],
  },

  linkedin: {
    slug: 'linkedin',
    hero: {
      badge: '🔵 Viu essa vaga no LinkedIn?',
      headline: 'Você vê vagas incríveis no LinkedIn. Mas o ATS não vê você.',
      subheadline:
        'Cole a vaga que você viu no LinkedIn, envie seu currículo atual e a IA identifica exatamente por que você não está sendo chamado — e reescreve seu CV para passar na triagem automática. Score ATS completo. Grátis para testar.',
      ctaLabel: 'Analisar meu currículo grátis',
      trustLine: `Preview e análise gratuitos. Pague apenas ${MICRO_SAAS_PRICE_LABEL} se quiser o PDF + DOCX profissional.`,
      bullets: [
        'Score ATS detalhado: veja onde seu currículo perde pontos',
        'Reescrita baseada nas keywords da vaga que você viu',
        'Sem assinatura — pagamento único só se decidir baixar',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'analysisPreview', 'value', 'testimonials', 'pricing', 'faq'],
  },

  // Novas LPs de Nicho
  estagio: {
    slug: 'estagio',
    hero: {
      badge: '🎓 Oportunidade: Estágio',
      headline: 'Sem experiência? Destaque seu potencial no currículo.',
      subheadline: 'Nossa IA sabe exatamente como traduzir projetos acadêmicos e habilidades comportamentais na linguagem que o RH procura para vagas de estágio e trainee.',
      ctaLabel: 'Criar currículo de estágio',
      trustLine: `Otimize e veja o resultado de graça. Pague apenas ${MICRO_SAAS_PRICE_LABEL} para baixar.`,
      bullets: [
        'Foco em habilidades e potencial',
        'Realce de projetos da faculdade',
        'Sem necessidade de experiência prévia',
      ],
    },
    sections: ['socialProof', 'comoFunciona', 'analysisPreview', 'value', 'testimonials', 'pricing', 'faq'],
  },
  junior: {
    slug: 'junior',
    hero: {
      badge: '💻 Vagas Junior e Pleno',
      headline: 'O currículo tech perfeito para furar a bolha Junior.',
      subheadline: 'Destacar as stacks corretas é o que te separa da entrevista técnica. A IA adapta seu perfil exatamente para as exigências da stack da vaga desejada.',
      ctaLabel: 'Otimizar perfil tech',
      trustLine: `Veja seu ATS Score gratuitamente. Faça o download por apenas ${MICRO_SAAS_PRICE_LABEL}.`,
      bullets: [
        'Ajuste fino de Hard e Soft Skills',
        'Score ATS detalhado por tecnologia',
        'Formatação aprovada por tech recruiters',
      ],
    },
    sections: ['dor', 'comoFunciona', 'analysisPreview', 'value', 'testimonials', 'pricing', 'faq'],
  },
  gupy: {
    slug: 'gupy',
    hero: {
      badge: '🎯 Vagas Gupy / Kenoby',
      headline: 'Passe na triagem da Gupy sem depender da sorte.',
      subheadline: 'O segredo da Gupy é o mapeamento exato de palavras-chave. Nossa IA analisa a descrição da vaga e reescreve suas experiências para dar match na inteligência artificial do RH.',
      ctaLabel: 'Aumentar meu Match na Gupy',
      trustLine: `Teste o match gratuitamente. Baixe o PDF final por só ${MICRO_SAAS_PRICE_LABEL}.`,
      bullets: [
        'Aumento drástico de Match/Aderência',
        'Injeção inteligente de palavras-chave',
        'Modelo sem formatações que quebram o parser',
      ],
    },
    sections: ['dor', 'comoFunciona', 'analysisPreview', 'value', 'testimonials', 'pricing', 'faq'],
  },
};
