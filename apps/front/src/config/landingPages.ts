import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";
import type { CanvasPersonaKey } from "@/hooks/useCanvasPersona";

export type LpSection = 
  | 'socialProof' 
  | 'dor' 
  | 'comoFunciona' 
  | 'improvements'
  | 'beforeAfter'
  | 'analysisPreview' 
  | 'value' 
  | 'testimonials' 
  | 'pricing' 
  | 'faq'
  | 'metrics'
  | 'audience'
  | 'checklist';

export type LpCategory = 'channel' | 'niche' | 'tech' | 'lead-gen';

export type LpStatus = 'core' | 'validated' | 'experiment' | 'seo-only' | 'deprecated';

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
  category?: LpCategory;
  status?: LpStatus;
  canonicalPath?: string;
  isLeadCapture?: boolean;
  hero: LpHeroContent;
  sections: LpSection[];
  persona?: CanvasPersonaKey;
}

export const landingPagesRegistry = {
  // LPs de Canal (Tráfego Pago)
  instagram: {
    slug: 'instagram',
    category: 'channel',
    status: 'validated',
    canonicalPath: '/lp/instagram',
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
    sections: ['socialProof', 'dor', 'comoFunciona', 'improvements', 'audience', 'beforeAfter', 'metrics', 'analysisPreview', 'value', 'testimonials', 'checklist', 'pricing', 'faq'],
  },
  whatsapp: {
    slug: 'whatsapp',
    category: 'channel',
    status: 'validated',
    canonicalPath: '/lp/whatsapp',
    hero: {
      badge: '💬 Desafio do WhatsApp',
      headline: 'Pare de enviar o mesmo currículo <br/>para todas as vagas.',
      subheadline: 'Recrutadores no WhatsApp recebem dezenas de PDFs iguais. Destaque-se enviando uma versão adaptada com IA especificamente para a vaga anunciada.',
      ctaLabel: 'Adaptar currículo agora',
      trustLine: `Preview gratuito. Pague apenas ${MICRO_SAAS_PRICE_LABEL} se decidir fazer o download.`,
      bullets: [
        'Versão otimizada para a vaga do grupo/conversa',
        'Destaque das competências exigidas',
        'Download rápido em PDF e Word',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'improvements', 'audience', 'beforeAfter', 'metrics', 'analysisPreview', 'value', 'testimonials', 'checklist', 'pricing', 'faq'],
  },
  google: {
    slug: 'google',
    category: 'channel',
    status: 'validated',
    canonicalPath: '/lp/google',
    hero: {
      badge: '🔍 Buscando Vagas?',
      headline: 'Otimize seu currículo para <br/>vencer os sistemas ATS.',
      subheadline: 'Suba seu currículo, cole a descrição da vaga e nossa IA reescreve os pontos-chave para dar match com os termos que os robôs de RH buscam.',
      ctaLabel: 'Otimizar currículo grátis',
      trustLine: `Score ATS gratuito. Baixe por apenas ${MICRO_SAAS_PRICE_LABEL}.`,
      bullets: [
        'Alinhamento exato com a vaga de busca',
        'Injeção inteligente de palavras-chave',
        'Visualização imediata do score',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'improvements', 'audience', 'beforeAfter', 'metrics', 'analysisPreview', 'value', 'testimonials', 'checklist', 'pricing', 'faq'],
  },
  facebook: {
    slug: 'facebook',
    category: 'channel',
    status: 'validated',
    canonicalPath: '/lp/facebook',
    hero: {
      badge: '👥 Grupos de Vagas?',
      headline: 'A forma mais rápida de se destacar <br/>na pilha de currículos.',
      subheadline: 'Não perca tempo editando o currículo manualmente. A IA faz isso em 2 minutos para cada vaga que você encontrar nos grupos e redes sociais.',
      ctaLabel: 'Começar a otimizar',
      trustLine: `Sem mensalidade. Pagamento único de ${MICRO_SAAS_PRICE_LABEL} por download.`,
      bullets: [
        'Velocidade: pronto em minutos',
        'Visual limpo e profissional',
        'Score ATS detalhado',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'improvements', 'audience', 'beforeAfter', 'metrics', 'analysisPreview', 'value', 'testimonials', 'checklist', 'pricing', 'faq'],
  },
  reddit: {
    slug: 'reddit',
    category: 'channel',
    status: 'experiment',
    canonicalPath: '/lp/reddit',
    hero: {
      badge: '👽 Comunidade Reddit',
      headline: 'Sem bullshit. Otimização real <br/>de currículo baseada em dados.',
      subheadline: 'Suba o PDF, cole a Job Description e a engine injeta as keywords com contexto semântico correto. Preview grátis, sem login.',
      ctaLabel: 'Testar a engine',
      trustLine: `Sem bullshit. Preview de graça, ${MICRO_SAAS_PRICE_LABEL} no download.`,
      bullets: [
        'Keyword extraction da JD via LLM',
        'Preview HTML imediato sem login',
        'Output limpo em PDF e DOCX',
      ],
    },
    sections: ['comoFunciona', 'dor', 'improvements', 'beforeAfter', 'analysisPreview', 'value', 'pricing', 'faq'],
  },
  linkedin: {
    slug: 'linkedin',
    category: 'channel',
    status: 'validated',
    canonicalPath: '/lp/linkedin',
    hero: {
      badge: '🔵 Viu essa vaga no LinkedIn?',
      headline: 'Você vê ótimas vagas no LinkedIn. <br/>Mas o ATS não vê você.',
      subheadline: 'Cole a vaga, envie seu CV e veja exatamente por que você não passa na triagem — com score ATS detalhado e reescrita automática.',
      ctaLabel: 'Analisar meu currículo grátis',
      trustLine: `Preview gratuito. Pague apenas ${MICRO_SAAS_PRICE_LABEL} para baixar PDF + DOCX.`,
      bullets: [
        'Score ATS: veja onde perde pontos',
        'Reescrita baseada nas keywords da vaga',
        'Pagamento único só se decidir baixar',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'improvements', 'audience', 'beforeAfter', 'metrics', 'analysisPreview', 'value', 'testimonials', 'checklist', 'pricing', 'faq'],
  },

  // LPs de Nicho (SEO Orgânico)
  estagio: {
    slug: 'estagio',
    category: 'niche',
    status: 'validated',
    canonicalPath: '/curriculo-para-estagio',
    persona: 'estagio',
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
    sections: ['socialProof', 'dor', 'comoFunciona', 'improvements', 'audience', 'beforeAfter', 'metrics', 'analysisPreview', 'value', 'testimonials', 'checklist', 'pricing', 'faq'],
  },
  junior: {
    slug: 'junior',
    category: 'niche',
    status: 'validated',
    canonicalPath: '/curriculo-programador-junior',
    persona: 'programador',
    hero: {
      badge: '💻 Vagas Junior e Pleno',
      headline: 'O currículo tech ideal para <br/>furar a bolha Junior.',
      subheadline: 'Destacar as stacks corretas é o que te separa da entrevista técnica. A IA adapta seu perfil exatamente para as exigências da stack da vaga desejada.',
      ctaLabel: 'Otimizar perfil tech',
      trustLine: `Veja seu ATS Score gratuitamente. Faça o download por apenas ${MICRO_SAAS_PRICE_LABEL}.`,
      bullets: [
        'Ajuste fino de Hard e Soft Skills',
        'Score ATS detalhado por tecnologia',
        'Formatação aprovada por tech recruiters',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'improvements', 'audience', 'beforeAfter', 'metrics', 'analysisPreview', 'value', 'testimonials', 'checklist', 'pricing', 'faq'],
  },
  gupy: {
    slug: 'gupy',
    category: 'niche',
    status: 'validated',
    canonicalPath: '/curriculo-ats-gupy',
    persona: 'gupy',
    hero: {
      badge: '🎯 Vagas Gupy / Kenoby',
      headline: 'Passe na triagem da Gupy <br/>sem depender da sorte.',
      subheadline: 'O segredo da Gupy é o mapeamento exato de palavras-chave. Nossa IA analisa a descrição da vaga e reescreves suas experiências para dar match na inteligência artificial do RH.',
      ctaLabel: 'Aumentar meu Match na Gupy',
      trustLine: `Teste o match gratuitamente. Baixe o PDF final por só ${MICRO_SAAS_PRICE_LABEL}.`,
      bullets: [
        'Aumento drástico de Match/Aderência',
        'Injeção inteligente de palavras-chave',
        'Modelo sem formatações que quebram o parser',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'improvements', 'audience', 'beforeAfter', 'metrics', 'analysisPreview', 'value', 'testimonials', 'checklist', 'pricing', 'faq'],
  },

  // LP Técnica (Artigos / Content Marketing)
  tech: {
    slug: 'tech',
    category: 'tech',
    status: 'experiment',
    canonicalPath: '/lp/tech',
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
    category: 'lead-gen',
    status: 'core',
    canonicalPath: '/lp/template-gratis',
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
    category: 'lead-gen',
    status: 'core',
    canonicalPath: '/lp/template-gratis-obrigado',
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
  transicao: {
    slug: 'transicao',
    category: 'niche',
    status: 'validated',
    canonicalPath: '/curriculo-transicao-de-carreira',
    persona: 'transicao',
    hero: {
      badge: '🔄 Mudança de Rumo',
      headline: 'Mude de carreira <br/>sem começar do zero.',
      subheadline: 'Nossa IA identifica suas habilidades transferíveis e adapta seu histórico para a linguagem do novo cargo desejado. Mostre seu potencial para o ATS e garanta entrevistas na nova área.',
      ctaLabel: 'Adaptar meu currículo para nova área',
      trustLine: `Veja seu Match de graça. Pague apenas ${MICRO_SAAS_PRICE_LABEL} para baixar.`,
      bullets: [
        'Destaque de soft e hard skills transferíveis',
        'Reescrita focada na linguagem do cargo-alvo',
        'Score ATS grátis para a nova vaga',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'improvements', 'audience', 'beforeAfter', 'metrics', 'testimonials', 'checklist', 'pricing', 'faq'],
  },
  ingles: {
    slug: 'ingles',
    category: 'niche',
    status: 'validated',
    canonicalPath: '/curriculo-em-ingles',
    persona: 'ingles',
    hero: {
      badge: '🌎 Vagas Globais',
      headline: 'Adapte seu currículo <br/>para o padrão internacional.',
      subheadline: 'A IA traduz suas experiências para o inglês técnico de negócios, ajusta o formato para os padrões internacionais de compliance (US/UK) e injeta as palavras-chave da vaga em dólar ou euro.',
      ctaLabel: 'Criar meu currículo em Inglês',
      trustLine: `Tradução e preview gratuitos. Pague apenas ${MICRO_SAAS_PRICE_LABEL} para baixar.`,
      bullets: [
        'Tradução profissional para Inglês de negócios',
        'Layout livre de campos proibidos internacionalmente',
        'Score ATS alinhado a sistemas estrangeiros',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'improvements', 'audience', 'beforeAfter', 'metrics', 'testimonials', 'checklist', 'pricing', 'faq'],
  },
  'primeiro-emprego': {
    slug: 'primeiro-emprego',
    category: 'niche',
    status: 'validated',
    canonicalPath: '/curriculo-primeiro-emprego',
    persona: 'primeiro-emprego',
    hero: {
      badge: '🎓 Início de Carreira',
      headline: 'Sem experiência? <br/>Transforme seu potencial em currículo.',
      subheadline: 'A IA do Applin traduz projetos de faculdade, cursos, voluntariados e sua formação acadêmica na linguagem profissional que os recrutadores e o ATS exigem para vagas de entrada.',
      ctaLabel: 'Criar meu primeiro currículo profissional',
      trustLine: `Crie de graça. Pague apenas ${MICRO_SAAS_PRICE_LABEL} se gostar do resultado.`,
      bullets: [
        'Foco em habilidades e projetos práticos',
        'Substituição de falta de XP por potencial e cursos',
        'Modelo ATS-safe aprovado por recrutadores',
      ],
    },
    sections: ['socialProof', 'dor', 'comoFunciona', 'improvements', 'audience', 'beforeAfter', 'metrics', 'testimonials', 'checklist', 'pricing', 'faq'],
  },
} as const satisfies Record<string, LandingPageConfig>;

export type LpVariantKey = keyof typeof landingPagesRegistry;

export function isValidLpVariant(variant: string): variant is LpVariantKey {
  return Object.prototype.hasOwnProperty.call(landingPagesRegistry, variant);
}

export function getLandingPageConfig(variant: string): LandingPageConfig {
  if (!isValidLpVariant(variant)) {
    throw new Error(
      `Variante de landing page inválida: "${variant}". Variantes disponíveis: ${Object.keys(landingPagesRegistry).join(', ')}`
    );
  }
  return landingPagesRegistry[variant] as LandingPageConfig;
}
