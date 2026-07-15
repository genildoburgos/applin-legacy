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
  isLeadCapture?: boolean;
  hero: LpHeroContent;
  sections: LpSection[];
}

export const landingPagesRegistry: Record<string, LandingPageConfig> = {
  // LPs de Canal (Tráfego Pago)
  instagram: {
    slug: 'instagram',
    hero: {
      badge: '📲 Viu no Instagram?',
      headline: 'Seu currículo pode estar <br/>travando suas entrevistas.',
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
      badge: '💬 Te mandaram essa dica?',
      headline: 'Currículo pronto para essa vaga. <br/>Sem cadastro.',
      subheadline: 'Envie seu currículo, cole a descrição da vaga e receba uma versão adaptada antes de fechar o WhatsApp. Veja o resultado antes de pagar qualquer coisa.',
      ctaLabel: 'Adaptar meu currículo',
      trustLine: `Resultado em minutos. ${MICRO_SAAS_PRICE_LABEL} para baixar PDF + DOCX.`,
      bullets: [
        'Resultado antes de sair do WhatsApp',
        'Pague só se gostar do resultado',
        'Sem assinatura ou mensalidade',
      ],
    },
    sections: ['socialProof', 'comoFunciona', 'analysisPreview', 'value', 'pricing', 'faq'],
  },
  google: {
    slug: 'google',
    hero: {
      badge: '🎯 Currículo otimizado para ATS',
      headline: `Score ATS grátis. <br/>Download por ${MICRO_SAAS_PRICE_LABEL}.`,
      subheadline: 'A IA analisa a vaga, identifica palavras-chave críticas e adapta seu currículo para passar na triagem automática (ATS). Veja o score completo antes de pagar.',
      ctaLabel: 'Ver meu Score ATS grátis',
      trustLine: `Preview 100% gratuito. Pague ${MICRO_SAAS_PRICE_LABEL} apenas para baixar.`,
      bullets: [
        'Score ATS com detalhes completos',
        'Pagamento único, sem assinatura',
        'Entrega por e-mail em minutos',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'analysisPreview', 'value', 'testimonials', 'pricing', 'faq'],
  },
  facebook: {
    slug: 'facebook',
    hero: {
      badge: '🔒 Garantia Incondicional',
      headline: 'Currículo aprovado ou seu dinheiro de volta. <br/>Simples assim.',
      subheadline: 'Nossa IA reescreve seu currículo para a vaga exata que você quer. Teste grátis, veja o resultado e pague só se gostar. Não gostou? Reembolso integral em 7 dias.',
      ctaLabel: 'Refazer meu currículo agora',
      trustLine: `Satisfação garantida ou estorno completo. Apenas ${MICRO_SAAS_PRICE_LABEL}.`,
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
      badge: '⚡ ATS Keyword Matching',
      headline: 'Seu CV bom está sendo filtrado por um regex ruim. <br/>Conserte isso.',
      subheadline: 'Suba o PDF, cole a Job Description e a engine injeta as keywords com contexto semântico correto. Preview grátis, sem login.',
      ctaLabel: 'Testar a engine',
      trustLine: `Sem bullshit. Preview de graça, ${MICRO_SAAS_PRICE_LABEL} no download.`,
      bullets: [
        'Keyword extraction da JD via LLM',
        'Preview HTML imediato sem login',
        'Output limpo em PDF e DOCX',
      ],
    },
    sections: ['comoFunciona', 'analysisPreview', 'value', 'pricing', 'faq'],
  },
  linkedin: {
    slug: 'linkedin',
    hero: {
      badge: '🔵 Viu essa vaga no LinkedIn?',
      headline: 'Você vê vagas incríveis no LinkedIn. <br/>Mas o ATS não vê você.',
      subheadline: 'Cole a vaga, envie seu CV e veja exatamente por que você não passa na triagem — com score ATS detalhado e reescrita automática.',
      ctaLabel: 'Analisar meu currículo grátis',
      trustLine: `Preview gratuito. Pague apenas ${MICRO_SAAS_PRICE_LABEL} para baixar PDF + DOCX.`,
      bullets: [
        'Score ATS: veja onde perde pontos',
        'Reescrita baseada nas keywords da vaga',
        'Pagamento único só se decidir baixar',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'analysisPreview', 'value', 'testimonials', 'pricing', 'faq'],
  },

  // LPs de Nicho (SEO Orgânico)
  estagio: {
    slug: 'estagio',
    hero: {
      badge: '🎓 Oportunidade: Estágio',
      headline: 'Sem experiência? <br/>Destaque seu potencial no currículo.',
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
      headline: 'O currículo tech perfeito para <br/>furar a bolha Junior.',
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
      headline: 'Passe na triagem da Gupy <br/>sem depender da sorte.',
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

  // LP Técnica (Artigos / Content Marketing)
  tech: {
    slug: 'tech',
    hero: {
      badge: '🧠 Como funciona por dentro',
      headline: 'ATS Score Engine: como a IA calcula <br/>a aderência do seu currículo à vaga.',
      subheadline: 'Extração de keywords via NLP, matching semântico e reescrita contextual. Veja o score em tempo real — sem cadastro, sem paywall no preview.',
      ctaLabel: 'Testar a engine agora',
      trustLine: `Open preview. Pagamento único de ${MICRO_SAAS_PRICE_LABEL} apenas no download.`,
      bullets: [
        'Keyword extraction da Job Description via LLM',
        'Score de aderência com breakdown por seção',
        'Output em PDF ATS-safe + DOCX editável',
      ],
    },
    sections: ['comoFunciona', 'analysisPreview', 'value', 'pricing', 'faq'],
  },

  // Isca Digital (Lead Capture)
  'template-gratis': {
    slug: 'template-gratis',
    isLeadCapture: true,
    hero: {
      badge: '🎁 Download Gratuito',
      headline: 'O Modelo de Currículo que a Inteligência Artificial da Gupy <br/>consegue ler.',
      subheadline: 'Esqueça os modelos bonitinhos do Canva. 70% dos currículos são descartados porque os robôs de RH não conseguem extrair o texto. Baixe o template em Word otimizado para sistemas ATS.',
      ctaLabel: 'Baixar Template Grátis',
      trustLine: '100% Gratuito. Sem spam.',
      bullets: [
        'Estrutura em colunas simples',
        'Fontes otimizadas para leitura de máquina',
        'Formato DOCX editável',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'faq'],
  },

  'template-gratis-obrigado': {
    slug: 'template-gratis-obrigado',
    hero: {
      badge: '✅ Sucesso!',
      headline: 'O template já está <br/>no seu e-mail.',
      subheadline: 'Agora você tem a estrutura certa. Mas o verdadeiro segredo para passar na triagem é usar as palavras-chave exatas da vaga que você quer. Nossa IA pode fazer isso por você em 3 minutos.',
      ctaLabel: 'Otimizar meu currículo com IA agora',
      trustLine: `Preview e Score ATS gratuitos. Pague apenas ${MICRO_SAAS_PRICE_LABEL} se gostar.`,
      bullets: [
        'Análise da Job Description vs Seu CV',
        'Injeção inteligente de palavras-chave',
        'Preview instantâneo sem cadastro',
      ],
    },
    sections: ['analysisPreview', 'value', 'testimonials', 'pricing', 'faq'],
  },
};
