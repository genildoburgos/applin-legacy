import { EmailCampaignType } from '../../../core/email-campaigns/entities/email-campaign-record.entity';
import { PersonalizedRecoveryData } from '../../../core/email-campaigns/recovery-email-enricher/personalized-recovery-data.interface';

export interface PaywallRecoveryTemplateInput {
  candidateName?: string;
  checkoutUrl: string;
  generatedAt: Date;
  type?: EmailCampaignType;
  campaignId?: string;
  frontendUrl?: string;
  price?: string;
  /** URL HTTP de cancelamento de inscrição (HMAC-SHA256). Substitui o mailto: */
  unsubscribeUrl?: string;
  /** Dados personalizados da análise. null = fallback para template genérico atual. */
  personalizedData?: PersonalizedRecoveryData | null;
}

// ---------------------------------------------------------------------------
// Helpers internos
// ---------------------------------------------------------------------------

function buildPreheaderText(type: EmailCampaignType): string {
  switch (type) {
    case 'paywall_recovery_2':
      return '7 em cada 10 currículos são eliminados antes de um humano ler. Veja por quê.';
    case 'paywall_recovery_3':
      return 'Calculamos sua compatibilidade com esta vaga. Os dados estão no relatório.';
    case 'paywall_recovery_4':
      return 'Menos que um café. Com garantia de devolução em 7 dias.';
    case 'paywall_recovery_5':
      return 'Último aviso: seu acesso ao currículo otimizado expira amanhã.';
    case 'paid_customer_usage_check':
      return 'Gostaríamos de saber se você já usou seu currículo otimizado.';
    case 'paid_customer_feedback':
      return 'Sua opinião ajuda outros candidatos. Leva menos de 30 segundos.';
    case 'paid_customer_testimonial_request':
      return 'Você toparia compartilhar sua experiência? 2–3 frases são suficientes.';
    case 'paid_customer_repurchase_soft':
      return 'Encontrou outra vaga? Cada oportunidade precisa de um currículo calibrado.';
    case 'paid_customer_reactivation':
      return 'Ainda na busca? O mercado muda rápido — seu currículo pode estar desatualizado.';
    default:
      return 'Seu currículo otimizado expira em 7 dias. Veja o que a IA encontrou.';
  }
}

/** Bloco de depoimento social — depoimentos variados para diferentes emails. */
function buildTestimonialBlock(variant: 'a' | 'b' = 'a'): string {
  if (variant === 'b') {
    return `
    <div style="background-color: #fffaf0; border-left: 3px solid #d99a00; padding: 14px 16px; margin: 20px 0; border-radius: 0 6px 6px 0;">
      <p style="margin: 0 0 8px 0; font-size: 14px; color: #2d3748; font-style: italic; line-height: 1.5;">
        &ldquo;Mandei o mesmo currículo para 20 vagas sem resposta. Depois da Applin, recebi 3 retornos em 5 dias.&rdquo;
      </p>
      <p style="margin: 0; font-size: 12px; color: #718096;">— C. R., Desenvolvedora Front-end</p>
    </div>
  `;
  }

  return `
    <div style="background-color: #fffaf0; border-left: 3px solid #d99a00; padding: 14px 16px; margin: 20px 0; border-radius: 0 6px 6px 0;">
      <p style="margin: 0 0 8px 0; font-size: 14px; color: #2d3748; font-style: italic; line-height: 1.5;">
        &ldquo;Estava há 2 meses sem retorno. Usei a Applin e em 4 dias fui chamado para entrevista na vaga que eu queria.&rdquo;
      </p>
      <p style="margin: 0; font-size: 12px; color: #718096;">— R. A., Gerente de Projetos</p>
    </div>
  `;
}

/** Barra visual de score bloqueado — transmite que o dado existe e está aguardando desbloqueio. */
function buildLockedScoreBlock(): string {
  return `
    <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0;">
      <div style="margin-bottom: 10px; overflow: hidden;">
        <span style="font-size: 14px; color: #4a5568; font-weight: 600;">Score de Compatibilidade ATS</span>
        <span style="font-size: 13px; color: #a0aec0; float: right;">&#128274; Bloqueado</span>
      </div>
      <div style="background-color: #e2e8f0; border-radius: 999px; height: 10px; overflow: hidden; margin-bottom: 10px;">
        <div style="background: linear-gradient(90deg, #d99a00, #f6ad55); height: 100%; width: 68%; border-radius: 999px;"></div>
      </div>
      <p style="margin: 0; font-size: 12px; color: #a0aec0; text-align: center;">
        Desbloqueie para ver o score exato, as palavras-chave ausentes e o currículo reescrito.
      </p>
    </div>
  `;
}

/** Linha de autoridade sem números inventados — usar até ter métricas reais. */
function buildAuthorityBlock(): string {
  return `
    <div style="background-color: #fffaf0; border-left: 3px solid #d99a00; padding: 12px 16px; margin: 0 0 20px 0; border-radius: 0 6px 6px 0;">
      <p style="margin: 0; font-size: 13px; color: #744210; line-height: 1.5;">
        A análise considera critérios utilizados por sistemas ATS populares do mercado, como
        <strong>Gupy</strong>, <strong>Greenhouse</strong> e <strong>Workday</strong>.
      </p>
    </div>
  `;
}

/** Nota de segurança Mercado Pago — reforça confiança antes do CTA de pagamento. */
function buildMercadoPagoBlock(price: string): string {
  return `
    <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; margin: 20px 0;">
      <p style="margin: 0; font-size: 13px; color: #4a5568; line-height: 1.6;">
        &#128274; Pagamento de <strong>${price}</strong> processado pelo <strong>Mercado Pago</strong>,
        uma das maiores plataformas de pagamento da América Latina.
      </p>
    </div>
  `;
}

/** Bloco completo de trust badges — usado no e-mail de comparação de preço. */
function buildTrustBadgesBlock(price: string): string {
  return `
    <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0;">
      <p style="margin: 0 0 10px 0; font-size: 13px; color: #4a5568; line-height: 1.5;">
        &#128274; Pagamento de <strong>${price}</strong> processado pelo <strong>Mercado Pago</strong>,
        uma das maiores plataformas de pagamento da América Latina.
      </p>
      <p style="margin: 0 0 10px 0; font-size: 13px; color: #4a5568; line-height: 1.5;">
        &#128737; <strong>Garantia incondicional de 7 dias</strong> &mdash; se não gostar do resultado,
        devolvemos o valor. Sem perguntas.
      </p>
      <p style="margin: 0; font-size: 13px; color: #4a5568; line-height: 1.5;">
        &#128196; Você recebe: PDF otimizado + DOCX edit&aacute;vel + relat&oacute;rio ATS completo.
      </p>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// Funções de personalização (score real + keyword chips)
// ---------------------------------------------------------------------------

/** HTML-escape para prevenir XSS em keywords vindas do currículo/vaga. */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/** Determina a cor do score bar baseado no valor do alignmentScore. */
function getScoreColor(score: number): string {
  if (score >= 70) return '#48bb78'; // green
  if (score >= 50) return '#ecc94b'; // yellow
  return '#f56565'; // red
}

/**
 * Renderiza bloco visual com o score real de compatibilidade ATS.
 * Inclui barra de progresso colorida e chips de keywords quando disponíveis.
 */
export function buildPersonalizedScoreBlock(
  data: PersonalizedRecoveryData,
): string {
  const score = Math.round(Math.min(100, Math.max(0, data.alignmentScore)));
  const color = getScoreColor(score);
  const jobTitleLine = data.jobTitle
    ? `<p style="margin: 0 0 12px 0; font-size: 13px; color: #718096;">Vaga analisada: <strong style="color: #2d3748;">${escapeHtml(data.jobTitle)}</strong></p>`
    : '';

  const keywordChips = buildKeywordChipsHtml(
    data.matchedKeywords,
    data.missingKeywords,
    data.totalMatchedCount,
    data.totalMissingCount,
  );

  const hasMoreKeywords =
    data.totalMatchedCount > data.matchedKeywords.length ||
    data.totalMissingCount > data.missingKeywords.length;

  const ctaLine = hasMoreKeywords
    ? `<p style="margin: 12px 0 0 0; font-size: 13px; color: #d99a00; font-weight: 600; text-align: center;">Desbloqueie para ver todos os ${data.totalMatchedCount + data.totalMissingCount} termos analisados &rarr;</p>`
    : '';

  return `
    <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0;">
      ${jobTitleLine}
      <div style="margin-bottom: 10px; overflow: hidden;">
        <span style="font-size: 14px; color: #4a5568; font-weight: 600;">Score de Compatibilidade ATS</span>
        <span style="font-size: 20px; color: ${color}; font-weight: bold; float: right;">${score}%</span>
      </div>
      <div style="background-color: #e2e8f0; border-radius: 999px; height: 10px; overflow: hidden; margin-bottom: 14px;">
        <div style="background-color: ${color}; height: 100%; width: ${score}%; border-radius: 999px;"></div>
      </div>
      ${keywordChips}
      ${ctaLine}
    </div>
  `;
}

/**
 * Renderiza chips HTML para keywords matched (verde) e missing (vermelho).
 * Inclui indicadores "+N mais" / "+N ausentes" quando o teaser é parcial.
 */
export function buildKeywordChipsHtml(
  matched: string[],
  missing: string[],
  totalMatchedCount: number,
  totalMissingCount: number,
): string {
  if (matched.length === 0 && missing.length === 0) return '';

  let html = '<div style="margin-top: 10px;">';

  for (const keyword of matched) {
    html += `<span style="display: inline-block; background-color: #c6f6d5; color: #22543d; font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: 12px; margin: 3px 4px 3px 0;">&#10003; ${escapeHtml(keyword)}</span>`;
  }

  if (totalMatchedCount > matched.length) {
    const extra = totalMatchedCount - matched.length;
    html += `<span style="display: inline-block; background-color: #e2e8f0; color: #4a5568; font-size: 11px; font-weight: 500; padding: 4px 10px; border-radius: 12px; margin: 3px 4px 3px 0;">+${extra} mais</span>`;
  }

  for (const keyword of missing) {
    html += `<span style="display: inline-block; background-color: #fed7d7; color: #742a2a; font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: 12px; margin: 3px 4px 3px 0;">&#10007; ${escapeHtml(keyword)}</span>`;
  }

  if (totalMissingCount > missing.length) {
    const extra = totalMissingCount - missing.length;
    html += `<span style="display: inline-block; background-color: #e2e8f0; color: #4a5568; font-size: 11px; font-weight: 500; padding: 4px 10px; border-radius: 12px; margin: 3px 4px 3px 0;">+${extra} ausentes</span>`;
  }

  html += '</div>';
  return html;
}

// ---------------------------------------------------------------------------
// Funções exportadas
// ---------------------------------------------------------------------------

export function buildPaywallRecoverySubject(
  type: EmailCampaignType = 'paywall_recovery_1',
  candidateName?: string,
): string {
  const name = candidateName?.split(' ')[0];
  const prefix = name ? `${name}, ` : '';

  /** Capitaliza primeira letra quando não há prefixo de nome */
  const cap = (text: string): string =>
    prefix ? text : text.charAt(0).toUpperCase() + text.slice(1);

  if (type === 'paywall_recovery_1') {
    return `${prefix}3 pontos que estão travando seu currículo no ATS`;
  }
  if (type === 'paywall_recovery_2') {
    return `${prefix}${cap('por que 7 em cada 10 currículos são eliminados antes de um humano ler')}`;
  }
  if (type === 'paywall_recovery_3') {
    return `${prefix}${cap('você viu o score de compatibilidade do seu currículo?')}`;
  }
  if (type === 'paywall_recovery_4') {
    return `${prefix}${cap('menos que um café. Garantia de 7 dias.')}`;
  }
  if (type === 'paywall_recovery_5') {
    return `${prefix}${cap('último aviso: seu acesso expira amanhã')}`;
  }
  if (type === 'paid_customer_usage_check') {
    return `${prefix}${cap('você já usou seu currículo em alguma vaga?')}`;
  }
  if (type === 'paid_customer_feedback') {
    return `${prefix}${cap('como foi a experiência com o currículo Applin?')}`;
  }
  if (type === 'paid_customer_testimonial_request') {
    return `${prefix}${cap('posso compartilhar sua experiência com o Applin?')}`;
  }
  if (type === 'paid_customer_repurchase_soft') {
    return `${prefix}${cap('aplicando para mais de uma vaga? Cada uma precisa de um currículo diferente.')}`;
  }
  if (type === 'paid_customer_reactivation') {
    return `${prefix}${cap('ainda na busca? Sua última versão pode estar desatualizada.')}`;
  }

  return `${prefix}3 pontos que estão travando seu currículo no ATS`;
}

export function buildPaywallRecoveryHtml(
  input: PaywallRecoveryTemplateInput,
): string {
  const type = input.type || 'paywall_recovery_1';
  const nameSalutation = input.candidateName ? `Olá, ${input.candidateName}!` : 'Olá!';
  const formattedDate = input.generatedAt.toLocaleDateString('pt-BR');
  const baseFrontUrl = input.frontendUrl || process.env.FRONTEND_URL || 'https://applin.com.br';
  const campaignId = input.campaignId || '';
  const price = input.price || 'R$ 19,00';
  const preheaderText = buildPreheaderText(type);
  const unsubscribeUrl =
    input.unsubscribeUrl ??
    'https://api.applin.com.br/email-campaigns/unsubscribe?token=invalid';

  let bodyContent = '';
  let ctaButtonText = 'Ver meu currículo adaptado &rarr;';
  let mainCtaUrl = input.checkoutUrl;

  if (type === 'paid_customer_usage_check') {
    mainCtaUrl = input.checkoutUrl;
    ctaButtonText = 'Ver meu currículo';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Seu currículo otimizado com IA está liberado e pronto para uso. Gostaríamos de saber se você já usou ele em alguma candidatura real.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 24px; font-weight: 600;">
        Você já se candidatou usando este currículo?
      </p>
      <div style="margin: 20px 0; text-align: center;">
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=yes" style="display: inline-block; padding: 10px 20px; background-color: #2f855a; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px; margin: 4px;">
          Sim, já usei
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=no" style="display: inline-block; padding: 10px 20px; background-color: #4a5568; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px; margin: 4px;">
          Ainda não usei
        </a>
      </div>
      <p style="font-size: 13px; color: #718096; margin-bottom: 20px; text-align: center;">
        (Não tentaremos te vender nada neste e-mail. Queremos apenas saber se deu tudo certo.)
      </p>
    `;
  } else if (type === 'paid_customer_feedback') {
    mainCtaUrl = `${baseFrontUrl}/feedback?id=${campaignId}`;
    ctaButtonText = 'Responder feedback rápido';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Queremos entender o impacto do seu novo currículo. O documento gerado pela Applin ficou melhor que o seu currículo original?
      </p>
      <div style="margin: 20px 0;">
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=much_better" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0; margin-bottom: 8px;">
          Muito melhor
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=somewhat_better" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0; margin-bottom: 8px;">
          Um pouco melhor
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=equal" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0; margin-bottom: 8px;">
          Igual
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=worse" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
          Pior
        </a>
      </div>
    `;
  } else if (type === 'paid_customer_testimonial_request') {
    mainCtaUrl = `${baseFrontUrl}/feedback?id=${campaignId}&amp;type=testimonial`;
    ctaButtonText = 'Compartilhar minha experiência &rarr;';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Vimos que você gostou do resultado. Fico feliz que tenha funcionado.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Temos um pedido simples: <strong>você toparia escrever 2-3 frases sobre como foi a experiência?</strong>
      </p>
      <p style="font-size: 14px; color: #718096; margin-bottom: 24px;">
        Seu feedback ajuda outras pessoas na mesma situação a confiar no processo. Você escolhe se quer aparecer com nome, cargo e LinkedIn, ou pode deixar anônimo.
      </p>
    `;
  } else if (type === 'paid_customer_repurchase_soft') {
    mainCtaUrl = `${baseFrontUrl}/canvas`;
    ctaButtonText = 'Otimizar para nova vaga &rarr;';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        O currículo que você gerou foi calibrado especificamente para aquela vaga: palavras-chave, posicionamento das competências e ordem das experiências.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        <strong>Um currículo otimizado para Vaga A pode ter uma pontuação baixa na triagem de Vaga B.</strong>
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Se você encontrou outra oportunidade, leva menos de 2 minutos para gerar uma versão adaptada.
      </p>
      <p style="font-size: 14px; color: #2f855a; font-weight: 500; margin-bottom: 24px;">
        Mesmo processo. Mesmo preço. Resultado específico para a nova vaga.
      </p>
    `;
  } else if (type === 'paid_customer_reactivation') {
    mainCtaUrl = `${baseFrontUrl}/canvas`;
    ctaButtonText = 'Adaptar para nova vaga &rarr;';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Busca ativa de emprego é desgastante. Se você ainda não fechou uma posição, saiba que isso é mais comum do que parece e raramente é falta de competência.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        O mercado muda rápido. As vagas que existem hoje têm descrições diferentes das de 30 dias atrás.
        <strong>Um currículo calibrado para a vaga certa, no momento certo, faz diferença real na triagem.</strong>
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Quando encontrar a próxima oportunidade, estamos aqui.
      </p>
      <p style="font-size: 14px; color: #2f855a; font-weight: 500; margin-bottom: 24px;">
        ${price}. Resultado em minutos.
      </p>
    `;
  } else if (type === 'paywall_recovery_2') {
    ctaButtonText = 'Ver meu relatório de compatibilidade &rarr;';
    bodyContent = `
      ${buildAuthorityBlock()}
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        A maioria das empresas usa sistemas ATS (Applicant Tracking System) para filtrar candidaturas automaticamente, antes de qualquer recrutador ver seu nome.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        O critério principal? <strong>Correspondência de palavras-chave com a descrição da vaga.</strong>
      </p>
      ${input.personalizedData ? buildPersonalizedScoreBlock(input.personalizedData) : ''}
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Um currículo genérico, mesmo com boa experiência, pode ser descartado porque usou &ldquo;gestão de equipes&rdquo; quando a vaga pede &ldquo;liderança de squads&rdquo;.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 24px;">
        O seu currículo já foi reescrito com as palavras-chave exatas desta vaga.
        <strong style="color: #2f855a;">Ao desbloquear, você vê quais termos entraram, quais ainda faltam e recebe o PDF, o DOCX e o relatório ATS completo.</strong>
      </p>
      ${buildTestimonialBlock()}
    `;
  } else if (type === 'paywall_recovery_3') {
    ctaButtonText = 'Ver meu score &rarr;';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Quando a IA analisou sua candidatura, calculou um score de compatibilidade entre o seu perfil e a vaga.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Esse número indica a probabilidade de o seu currículo passar pela triagem automática.
      </p>
      ${input.personalizedData ? buildPersonalizedScoreBlock(input.personalizedData) : buildLockedScoreBlock()}
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        <strong>Também identificou os pontos exatos que estavam reduzindo sua pontuação</strong>: palavras ausentes, seções mal posicionadas e habilidades não destacadas.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 24px;">
        Essas informações estão no seu relatório. <strong style="color: #2f855a;">Desbloqueie por ${price} e receba o PDF, o DOCX e a leitura completa do que está segurando sua pontuação.</strong>
      </p>
    `;
  } else if (type === 'paywall_recovery_4') {
    ctaButtonText = `Baixar agora por ${price} &rarr;`;
    const personalizedScoreSmall = input.personalizedData
      ? `<p style="font-size: 14px; color: #4a5568; margin-bottom: 16px;">Seu score de compatibilidade ATS: <strong style="color: ${getScoreColor(input.personalizedData.alignmentScore)};">${Math.round(input.personalizedData.alignmentScore)}%</strong>${input.personalizedData.jobTitle ? ` para <em>${escapeHtml(input.personalizedData.jobTitle)}</em>` : ''}</p>`
      : '';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 8px;">
        Currículo profissional num serviço tradicional: R$ 150 a R$ 400.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 8px;">
        Consultoria de RH para revisão: R$ 200+.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        <strong>Applin: ${price}.</strong>
      </p>
      ${personalizedScoreSmall}
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Sua versão otimizada já está salva. O que falta é desbloquear o PDF, o DOCX editável e o relatório ATS completo.
      </p>
      ${buildTrustBadgesBlock(price)}
      ${buildTestimonialBlock('b')}
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 24px;">
        O acesso a esta versão expira em 7 dias a partir da geração.
      </p>
    `;
  } else if (type === 'paywall_recovery_5') {
    ctaButtonText = 'Acessar antes que expire &rarr;';
    const personalizedUrgencyBlock = (() => {
      if (!input.personalizedData) return '';
      const pd = input.personalizedData;
      const missingOnly = pd.missingKeywords.slice(0, 2);
      if (missingOnly.length === 0) return '';
      const missingChips = missingOnly
        .map((kw) => `<span style="display: inline-block; background-color: #fed7d7; color: #742a2a; font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: 12px; margin: 3px 4px 3px 0;">&#10007; ${escapeHtml(kw)}</span>`)
        .join('');
      return `
        <div style="background-color: #fff5f5; border: 1px solid #fed7d7; border-radius: 8px; padding: 14px 16px; margin: 16px 0;">
          <p style="margin: 0 0 8px 0; font-size: 13px; color: #742a2a; font-weight: 600;">Termos que faltam no seu currículo:</p>
          ${missingChips}
          <p style="margin: 8px 0 0 0; font-size: 12px; color: #718096;">Estes termos são esperados pelos filtros ATS desta vaga.</p>
        </div>
      `;
    })();
    const personalizedScoreUrgent = input.personalizedData
      ? `<p style="font-size: 14px; color: #4a5568; margin-bottom: 12px;">Score atual: <strong style="color: ${getScoreColor(input.personalizedData.alignmentScore)}; font-size: 18px;">${Math.round(input.personalizedData.alignmentScore)}%</strong>${input.personalizedData.jobTitle ? ` — ${escapeHtml(input.personalizedData.jobTitle)}` : ''}</p>`
      : '';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Sua versão otimizada fica disponível por 7 dias a partir da geração.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #c53030; margin-bottom: 16px;">
        <strong>Amanhã, este acesso expira.</strong>
      </p>
      ${personalizedScoreUrgent}
      ${personalizedUrgencyBlock}
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        Se ainda quiser liberar o PDF, o DOCX editável e o relatório ATS completo desta vaga, este é o último momento.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #2f855a; font-weight: bold; margin-bottom: 20px;">
        ${price}. Garantia de 7 dias.
      </p>
      ${buildMercadoPagoBlock(price)}
    `;
  } else {
    // paywall_recovery_1 — primeiro e-mail, 2h após a geração
    ctaButtonText = 'Liberar PDF, DOCX e relatório &rarr;';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        A IA analisou a vaga e reescreveu seu currículo em 3 frentes:
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 6px;">
        <strong>Palavras-chave ATS</strong> inseridas onde o algoritmo de triagem procura.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 6px;">
        <strong>Competências reposicionadas</strong> para destacar o que mais importa nesta vaga.
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        <strong>Score de compatibilidade</strong> calculado e disponível para você no relatório.
      </p>
      ${input.personalizedData ? buildPersonalizedScoreBlock(input.personalizedData) : ''}
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
        <strong style="color: #2f855a;">Sua versão otimizada fica disponível por 7 dias a partir de hoje.</strong>
      </p>
      <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 24px;">
        Ao desbloquear agora, você recebe o PDF final, o DOCX editável e o relatório ATS completo desta vaga.
      </p>
      ${buildMercadoPagoBlock(price)}
    `;
  }

  const isPaidCustomer = type.startsWith('paid_customer');
  const footerExplanation = isPaidCustomer
    ? `Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em ${formattedDate}.`
    : `Você recebeu este e-mail porque gerou uma versão otimizada do seu currículo na Applin em ${formattedDate}.`;

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">

      <!-- Preheader oculto — visível apenas no inbox antes da abertura -->
      <span style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${preheaderText}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</span>

      <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
        <img src="cid:logo-full" alt="Applin — Currículo otimizado com IA" height="38" style="display: block; margin: 0 auto; height: 38px; border: 0;" />
      </div>

      ${bodyContent}

      <div style="margin: 32px 0; text-align: center;">
        <a href="${mainCtaUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; line-height: 1.6; border-bottom: 3px solid #b07d00;">
          ${ctaButtonText}
        </a>
      </div>

      ${!isPaidCustomer ? `
      <p style="font-size: 14px; color: #4a5568; margin-top: 24px; line-height: 1.6; font-style: italic;">
        <strong>P.S.:</strong> Garantia incondicional de 7 dias. Se não gostar do resultado, devolvemos o valor integral. Sem perguntas.
      </p>
      ` : ''}

      <p style="font-size: 14px; color: #4a5568; margin-top: 32px; line-height: 1.8;">
        Equipe Applin<br>
        <a href="mailto:suporte@applin.com.br" style="color: #d99a00; text-decoration: none; font-size: 13px;">suporte@applin.com.br</a>
      </p>

      <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">

      <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.8;">
        <p style="margin: 0 0 6px 0;">
          ${footerExplanation}
        </p>
        <p style="margin: 0 0 6px 0;">
          Caso deseje, você pode <a href="${unsubscribeUrl}" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
        </p>
        <p style="margin: 0 0 6px 0;">
          <a href="https://applin.com.br" style="color: #a0aec0; text-decoration: none;">applin.com.br</a>
          &nbsp;&middot;&nbsp;
          <a href="mailto:suporte@applin.com.br" style="color: #a0aec0; text-decoration: none;">suporte@applin.com.br</a>
          &nbsp;&middot;&nbsp;
          <a href="https://applin.com.br/privacidade" style="color: #a0aec0; text-decoration: underline;">Política de Privacidade</a>
        </p>
        <p style="margin: 0 0 6px 0; color: #a0aec0;">
          Acompanhe-nos: 
          <a href="https://www.instagram.com/applin.ia/" target="_blank" style="color: #a0aec0; text-decoration: none;">Instagram</a> &middot;
          <a href="https://www.tiktok.com/@applin.ia" target="_blank" style="color: #a0aec0; text-decoration: none;">TikTok</a> &middot;
          <a href="https://www.youtube.com/@applin_ia" target="_blank" style="color: #a0aec0; text-decoration: none;">YouTube</a> &middot;
          <a href="https://www.facebook.com/applin.ia/" target="_blank" style="color: #a0aec0; text-decoration: none;">Facebook</a>
        </p>
        <p style="margin: 0; color: #cbd5e0;">&copy; ${new Date().getFullYear()} Applin. Todos os direitos reservados.</p>
      </div>
    </div>
  `;
}

export function buildPaywallRecoveryText(
  input: PaywallRecoveryTemplateInput,
): string {
  const type = input.type || 'paywall_recovery_1';
  const nameSalutation = input.candidateName ? `Olá, ${input.candidateName}!` : 'Olá!';
  const formattedDate = input.generatedAt.toLocaleDateString('pt-BR');
  const baseFrontUrl = input.frontendUrl || 'https://applin.com.br';
  const campaignId = input.campaignId || '';
  const price = input.price || 'R$ 9,90';

  let bodyContent = '';
  let ctaLink = input.checkoutUrl;

  if (type === 'paid_customer_usage_check') {
    ctaLink = input.checkoutUrl;
    bodyContent =
      `Seu currículo otimizado com IA está liberado e pronto para uso. Gostaríamos de saber se você já usou ele em alguma candidatura real.\n\n` +
      `Você já se candidatou?\n` +
      `- Sim, já usei: ${baseFrontUrl}/feedback?id=${campaignId}&answer=yes\n` +
      `- Ainda não usei: ${baseFrontUrl}/feedback?id=${campaignId}&answer=no\n\n`;
  } else if (type === 'paid_customer_feedback') {
    ctaLink = `${baseFrontUrl}/feedback?id=${campaignId}`;
    bodyContent =
      `Queremos entender o impacto do seu novo currículo. O documento gerado pela Applin ficou melhor que o seu currículo original?\n\n` +
      `- Muito melhor: ${baseFrontUrl}/feedback?id=${campaignId}&answer=much_better\n` +
      `- Um pouco melhor: ${baseFrontUrl}/feedback?id=${campaignId}&answer=somewhat_better\n` +
      `- Igual: ${baseFrontUrl}/feedback?id=${campaignId}&answer=equal\n` +
      `- Pior: ${baseFrontUrl}/feedback?id=${campaignId}&answer=worse\n\n`;
  } else if (type === 'paid_customer_testimonial_request') {
    ctaLink = `${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial`;
    bodyContent =
      `Vimos que você gostou do resultado. Fico feliz que tenha funcionado.\n\n` +
      `Temos um pedido simples: você toparia escrever 2-3 frases sobre como foi a experiência?\n\n` +
      `Seu feedback ajuda outras pessoas na mesma situação a confiar no processo. Você escolhe se quer aparecer com nome, cargo e LinkedIn, ou pode deixar anônimo.\n\n`;
  } else if (type === 'paid_customer_repurchase_soft') {
    ctaLink = `${baseFrontUrl}/canvas`;
    bodyContent =
      `O currículo que você gerou foi calibrado especificamente para aquela vaga: palavras-chave, posicionamento das competências e ordem das experiências.\n\n` +
      `Um currículo otimizado para Vaga A pode ter uma pontuação baixa na triagem de Vaga B.\n\n` +
      `Se você encontrou outra oportunidade, leva menos de 2 minutos para gerar uma versão adaptada.\n\n` +
      `Mesmo processo. Mesmo preço. Resultado específico para a nova vaga.\n\n`;
  } else if (type === 'paid_customer_reactivation') {
    ctaLink = `${baseFrontUrl}/canvas`;
    bodyContent =
      `Busca ativa de emprego é desgastante. Se você ainda não fechou uma posição, saiba que isso é mais comum do que parece e raramente é falta de competência.\n\n` +
      `O mercado muda rápido. As vagas que existem hoje têm descrições diferentes das de 30 dias atrás. Um currículo calibrado para a vaga certa, no momento certo, faz diferença real na triagem.\n\n` +
      `Quando encontrar a próxima oportunidade, estamos aqui.\n\n` +
      `${price}. Resultado em minutos.\n\n`;
  } else if (type === 'paywall_recovery_2') {
    bodyContent =
      `Currículos analisados diariamente pela IA da Applin — para vagas em empresas que utilizam Gupy, Greenhouse e Workday.\n\n` +
      `A maioria das empresas usa sistemas ATS (Applicant Tracking System) para filtrar candidaturas automaticamente, antes de qualquer recrutador ver seu nome.\n\n` +
      `O critério principal? Correspondência de palavras-chave com a descrição da vaga.\n\n` +
      `Um currículo genérico, mesmo com boa experiência, pode ser descartado porque usou "gestão de equipes" quando a vaga pede "liderança de squads".\n\n` +
      `O seu currículo já foi reescrito com as palavras-chave exatas desta vaga. Ao desbloquear, você vê quais termos entraram, quais ainda faltam e recebe o PDF, o DOCX e o relatório ATS completo.\n\n` +
      `"Estava há 2 meses sem retorno. Usei a Applin e em 4 dias fui chamado para entrevista na vaga que eu queria." — R. A., Gerente de Projetos\n\n`;
  } else if (type === 'paywall_recovery_3') {
    bodyContent =
      `Quando a IA analisou sua candidatura, calculou um score de compatibilidade entre o seu perfil e a vaga.\n\n` +
      `Esse número indica a probabilidade de o seu currículo passar pela triagem automática.\n\n` +
      `Também identificou os pontos exatos que estavam reduzindo sua pontuação: palavras ausentes, seções mal posicionadas e habilidades não destacadas.\n\n` +
      `Essas informações estão no seu relatório. Desbloqueie por ${price} e receba o PDF, o DOCX e a leitura completa do que está segurando sua pontuação.\n\n`;
  } else if (type === 'paywall_recovery_4') {
    bodyContent =
      `Currículo profissional num serviço tradicional: R$ 150 a R$ 400.\n` +
      `Consultoria de RH para revisão: R$ 200+.\n` +
      `Applin: ${price}.\n\n` +
      `Sua versão otimizada já está salva. O que falta é desbloquear o PDF, o DOCX editável e o relatório ATS completo.\n\n` +
      `Pagamento de ${price} processado pelo Mercado Pago, uma das maiores plataformas de pagamento da América Latina.\n` +
      `Garantia incondicional de 7 dias — se não gostar, devolvemos o valor. Sem perguntas.\n\n` +
      `"Mandei o mesmo currículo para 20 vagas sem resposta. Depois da Applin, recebi 3 retornos em 5 dias." — C. R., Desenvolvedora Front-end\n\n` +
      `O acesso a esta versão expira em 7 dias a partir da geração.\n\n`;
  } else if (type === 'paywall_recovery_5') {
    bodyContent =
      `Sua versão otimizada fica disponível por 7 dias a partir da geração.\n\n` +
      `Amanhã, este acesso expira.\n\n` +
      `Se ainda quiser liberar o PDF, o DOCX editável e o relatório ATS completo desta vaga, este é o último momento.\n\n` +
      `${price}. Garantia de 7 dias.\n` +
      `Pagamento processado pelo Mercado Pago, uma das maiores plataformas de pagamento da América Latina.\n\n`;
  } else {
    // paywall_recovery_1 (default)
    bodyContent =
      `A IA analisou a vaga e reescreveu seu currículo em 3 frentes:\n\n` +
      `Palavras-chave ATS inseridas onde o algoritmo de triagem procura.\n` +
      `Competências reposicionadas para destacar o que mais importa nesta vaga.\n` +
      `Score de compatibilidade calculado e disponível para você no relatório.\n\n` +
      `Sua versão otimizada fica disponível por 7 dias a partir de hoje.\n\n` +
      `Ao desbloquear agora, você recebe o PDF final, o DOCX editável e o relatório ATS completo desta vaga.\n\n` +
      `Pagamento processado pelo Mercado Pago, uma das maiores plataformas de pagamento da América Latina.\n\n`;
  }

  const isPaidCustomer = type.startsWith('paid_customer');
  const footerExplanation = isPaidCustomer
    ? `Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em ${formattedDate}.`
    : `Você recebeu este e-mail porque gerou uma versão otimizada do seu currículo na Applin em ${formattedDate}.`;

  const unsubscribeUrl =
    input.unsubscribeUrl ??
    'https://api.applin.com.br/email-campaigns/unsubscribe?token=invalid';

  const psLine = isPaidCustomer ? '' : `P.S.: Garantia incondicional de 7 dias. Se não gostar do resultado, devolvemos o valor integral. Sem perguntas.\n\n`;

  return (
    `${nameSalutation}\n\n` +
    bodyContent +
    `Acesse o link:\n` +
    `${ctaLink}\n\n` +
    psLine +
    `Equipe Applin\n` +
    `suporte@applin.com.br | applin.com.br\n\n` +
    `--------------------------------------------------\n` +
    `${footerExplanation}\n` +
    `Para cancelar inscrição acesse: ${unsubscribeUrl}\n` +
    `Política de Privacidade: https://applin.com.br/privacidade\n` +
    `© ${new Date().getFullYear()} Applin`
  );
}
