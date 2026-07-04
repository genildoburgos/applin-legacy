import { EmailCampaignType } from '../../../core/email-campaigns/entities/email-campaign-record.entity';
import { PersonalizedRecoveryData } from '../../../core/email-campaigns/recovery-email-enricher/personalized-recovery-data.interface';
import {
  buildMasterLayoutHtml,
  buildPlainCta,
  buildPersonalSignature,
  escapeHtml,
} from './master-layout';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PaywallRecoveryTemplateInput {
  candidateName?: string;
  checkoutUrl: string;
  generatedAt: Date;
  type?: EmailCampaignType;
  campaignId?: string;
  frontendUrl?: string;
  price?: string;
  /** URL HTTP de cancelamento de inscrição (HMAC-SHA256) */
  unsubscribeUrl?: string;
  /** Dados personalizados da análise. null = fallback para template genérico. */
  personalizedData?: PersonalizedRecoveryData | null;
}

// ---------------------------------------------------------------------------
// Helpers internos
// ---------------------------------------------------------------------------

/**
 * Renderiza dados personalizados como texto inline — sem blocos visuais pesados.
 * Mantém o aspecto de email pessoal enquanto mostra dados reais.
 */
function buildPersonalizedBlock(pd: PersonalizedRecoveryData | null | undefined): string {
  if (!pd) return '';
  const score = Math.round(pd.alignmentScore);
  const jobLine = pd.jobTitle ? ` — ${escapeHtml(pd.jobTitle)}` : '';
  const scoreLine = `<p><strong>Score ATS: ${score}%</strong>${jobLine}</p>`;

  const matchedLine = pd.matchedKeywords.length > 0
    ? `<p style="color: #2f855a; font-size: 14px;">✓ Encontradas: ${pd.matchedKeywords.map(k => escapeHtml(k)).join(', ')}${pd.totalMatchedCount > pd.matchedKeywords.length ? ` (+${pd.totalMatchedCount - pd.matchedKeywords.length} mais)` : ''}</p>`
    : '';

  const missingLine = pd.missingKeywords.length > 0
    ? `<p style="color: #c53030; font-size: 14px;">✗ Ausentes: ${pd.missingKeywords.map(k => escapeHtml(k)).join(', ')}${pd.totalMissingCount > pd.missingKeywords.length ? ` (+${pd.totalMissingCount - pd.missingKeywords.length} ausentes)` : ''}</p>`
    : '';

  return scoreLine + matchedLine + missingLine;
}

/** Versão texto-puro dos dados personalizados */
function buildPersonalizedText(pd: PersonalizedRecoveryData | null | undefined): string {
  if (!pd) return '';
  const score = Math.round(pd.alignmentScore);
  let lines = `\nScore ATS: ${score}%${pd.jobTitle ? ` — ${pd.jobTitle}` : ''}\n`;
  if (pd.matchedKeywords.length > 0) {
    lines += `✓ Encontradas: ${pd.matchedKeywords.join(', ')}${pd.totalMatchedCount > pd.matchedKeywords.length ? ` (+${pd.totalMatchedCount - pd.matchedKeywords.length} mais)` : ''}\n`;
  }
  if (pd.missingKeywords.length > 0) {
    lines += `✗ Ausentes: ${pd.missingKeywords.join(', ')}${pd.totalMissingCount > pd.missingKeywords.length ? ` (+${pd.totalMissingCount - pd.missingKeywords.length} ausentes)` : ''}\n`;
  }
  return lines + '\n';
}

// ---------------------------------------------------------------------------
// Subjects
// ---------------------------------------------------------------------------

export function buildPaywallRecoverySubject(
  type: EmailCampaignType = 'paywall_recovery_1',
  candidateName?: string,
): string {
  const name = candidateName?.split(' ')[0];
  const prefix = name ? `${name}, ` : '';
  const cap = (text: string): string =>
    prefix ? text : text.charAt(0).toUpperCase() + text.slice(1);

  const subjects: Partial<Record<EmailCampaignType, string>> = {
    paywall_recovery_1: 'a IA encontrou 3 ajustes no seu currículo',
    paywall_recovery_2: 'como os filtros automáticos analisam seu currículo',
    paywall_recovery_3: 'seu score de compatibilidade ficou pronto',
    paywall_recovery_4: 'seu currículo editado está salvo aqui',
    paywall_recovery_5: 'lembrete sobre seu currículo',
    paid_customer_usage_check: 'você já usou seu currículo em alguma vaga?',
    paid_customer_feedback: 'como foi a experiência com o currículo?',
    paid_customer_testimonial_request: 'posso compartilhar sua experiência?',
    paid_customer_repurchase_soft: 'precisa de outra versão do currículo?',
    paid_customer_reactivation: 'posso ajudar com a próxima vaga?',
  };

  const text = subjects[type] || 'a IA encontrou 3 ajustes no seu currículo';
  return `${prefix}${cap(text)}`;
}

// ---------------------------------------------------------------------------
// HTML Builder
// Modo: PERSONAL_PLAIN — Todos os recovery/campanha usam este modo.
// ---------------------------------------------------------------------------

export function buildPaywallRecoveryHtml(
  input: PaywallRecoveryTemplateInput,
): string {
  const type = input.type || 'paywall_recovery_1';
  const formattedDate = input.generatedAt.toLocaleDateString('pt-BR');
  const unsubscribeUrl =
    input.unsubscribeUrl ?? 'https://api.applin.com.br/email-campaigns/unsubscribe?token=invalid';

  const isPaidCustomer = type.startsWith('paid_customer');
  const footerExplanation = isPaidCustomer
    ? `Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em ${formattedDate}.`
    : `Você recebeu este e-mail porque gerou uma versão otimizada do seu currículo na Applin em ${formattedDate}.`;

  const name = input.candidateName ? input.candidateName.split(' ')[0] : '';
  const salutation = name ? `Oi ${name},` : 'Oi,';
  const pd = input.personalizedData;
  const personalizedHtml = buildPersonalizedBlock(pd);
  const baseFrontUrl = input.frontendUrl || process.env.FRONTEND_URL || 'https://applin.com.br';
  const campaignId = input.campaignId || '';

  let bodyContent = '';

  // -------------------------------------------------------------------------
  // Paywall Recovery 1–5 (pré-compra)
  // -------------------------------------------------------------------------
  if (type === 'paywall_recovery_1') {
    bodyContent = `
      <p>${salutation}</p>
      <p>Vi que você usou a Applin para adaptar seu currículo. A versão otimizada com as palavras-chave da vaga já está pronta.</p>
      ${personalizedHtml}
      <p>Sua versão fica disponível por 7 dias. Ao desbloquear, você recebe o PDF final, o DOCX editável e o relatório ATS completo.</p>
      ${buildPlainCta(input.checkoutUrl, 'Acessar meu currículo →')}
      <p>Qualquer dúvida, é só responder a este e-mail.</p>
      ${buildPersonalSignature()}
    `;
  } else if (type === 'paywall_recovery_2') {
    bodyContent = `
      <p>${salutation}</p>
      <p>A maioria das empresas usa sistemas ATS para filtrar candidaturas automaticamente. O critério principal é a correspondência de palavras-chave com a descrição da vaga.</p>
      ${personalizedHtml}
      <p>O seu currículo já foi reescrito com as palavras-chave exatas desta vaga. Ao desbloquear, você vê quais termos entraram e recebe o PDF, o DOCX e o relatório completo.</p>
      ${buildPlainCta(input.checkoutUrl, 'Ver meu relatório →')}
      <p>Se precisar de ajuda, é só responder aqui.</p>
      ${buildPersonalSignature()}
    `;
  } else if (type === 'paywall_recovery_3') {
    bodyContent = `
      <p>${salutation}</p>
      <p>A IA calculou o score de compatibilidade do seu currículo com a vaga que você enviou e mapeou os pontos que estavam reduzindo sua pontuação.</p>
      ${personalizedHtml}
      <p>O relatório completo com os termos recomendados e as versões PDF e DOCX editável estão disponíveis no link abaixo:</p>
      ${buildPlainCta(input.checkoutUrl, 'Ver meu score completo →')}
      <p>Qualquer dúvida é só responder.</p>
      ${buildPersonalSignature()}
    `;
  } else if (type === 'paywall_recovery_4') {
    const scoreNote = pd ? ` O score ficou em <strong>${Math.round(pd.alignmentScore)}%</strong> de compatibilidade.` : '';
    bodyContent = `
      <p>${salutation}</p>
      <p>Seu currículo adaptado para a vaga continua salvo.${scoreNote}</p>
      <p>Se quiser baixar o PDF otimizado e a versão DOCX editável, o link abaixo ainda funciona por mais alguns dias.</p>
      ${buildPlainCta(input.checkoutUrl, 'Acessar meu currículo →')}
      <p>Qualquer dúvida é só responder.</p>
      ${buildPersonalSignature()}
    `;
  } else if (type === 'paywall_recovery_5') {
    bodyContent = `
      <p>${salutation}</p>
      <p>Sua versão otimizada fica disponível por 7 dias a partir da geração. <strong>Amanhã, este acesso expira.</strong></p>
      ${personalizedHtml}
      <p>Se ainda quiser liberar o PDF, o DOCX editável e o relatório ATS completo, este é o último momento:</p>
      ${buildPlainCta(input.checkoutUrl, 'Acessar antes que expire →')}
      <p>Desejo sucesso na sua candidatura!</p>
      ${buildPersonalSignature()}
    `;

  // -------------------------------------------------------------------------
  // Paid Customer (pós-compra)
  // -------------------------------------------------------------------------
  } else if (type === 'paid_customer_usage_check') {
    bodyContent = `
      <p>${salutation}</p>
      <p>Seu currículo otimizado está liberado e pronto para uso. Gostaríamos de saber se você já usou em alguma candidatura.</p>
      <p><strong>Você já se candidatou usando este currículo?</strong></p>
      <p>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=yes" style="color: #1a0dab; text-decoration: underline; margin-right: 16px;">Sim, já usei</a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=no" style="color: #1a0dab; text-decoration: underline;">Ainda não usei</a>
      </p>
      <p style="font-size: 13px; color: #718096;">(Não tentaremos te vender nada. Queremos saber se deu certo.)</p>
      ${buildPersonalSignature()}
    `;
  } else if (type === 'paid_customer_feedback') {
    bodyContent = `
      <p>${salutation}</p>
      <p>Queremos entender o impacto do seu novo currículo. O documento gerado ficou melhor que o original?</p>
      <p>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=much_better" style="color: #1a0dab; text-decoration: underline;">Muito melhor</a> · 
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=somewhat_better" style="color: #1a0dab; text-decoration: underline;">Um pouco melhor</a> · 
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=equal" style="color: #1a0dab; text-decoration: underline;">Igual</a> · 
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=worse" style="color: #1a0dab; text-decoration: underline;">Pior</a>
      </p>
      ${buildPersonalSignature()}
    `;
  } else if (type === 'paid_customer_testimonial_request') {
    bodyContent = `
      <p>${salutation}</p>
      <p>Vimos que você gostou do resultado. Fico feliz que tenha funcionado.</p>
      <p>Temos um pedido simples: <strong>você toparia escrever 2–3 frases sobre como foi a experiência?</strong></p>
      <p style="font-size: 14px; color: #718096;">Seu feedback ajuda outras pessoas na mesma situação. Pode ser anônimo se preferir.</p>
      ${buildPlainCta(`${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial`, 'Compartilhar minha experiência →')}
      ${buildPersonalSignature()}
    `;
  } else if (type === 'paid_customer_repurchase_soft') {
    bodyContent = `
      <p>${salutation}</p>
      <p>O currículo que você gerou foi calibrado para aquela vaga específica: palavras-chave, posicionamento e ordem das experiências.</p>
      <p>Um currículo otimizado para Vaga A pode ter pontuação baixa na triagem de Vaga B. Se encontrou outra oportunidade, leva menos de 2 minutos para gerar uma nova versão adaptada.</p>
      ${buildPlainCta(`${baseFrontUrl}/canvas`, 'Otimizar para nova vaga →')}
      ${buildPersonalSignature()}
    `;
  } else if (type === 'paid_customer_reactivation') {
    bodyContent = `
      <p>${salutation}</p>
      <p>Busca ativa de emprego é desgastante. Se você ainda não fechou uma posição, saiba que isso é mais comum do que parece.</p>
      <p>O mercado muda rápido. As vagas de hoje têm descrições diferentes das de 30 dias atrás. Um currículo calibrado para a vaga certa faz diferença real na triagem.</p>
      <p>Quando encontrar a próxima oportunidade, estamos aqui.</p>
      ${buildPlainCta(`${baseFrontUrl}/canvas`, 'Adaptar para nova vaga →')}
      ${buildPersonalSignature()}
    `;
  }

  return buildMasterLayoutHtml({
    layoutMode: 'PERSONAL_PLAIN',
    bodyContent,
    footerExplanation,
    unsubscribeUrl,
  });
}

// ---------------------------------------------------------------------------
// Text Builder (plain text fallback)
// ---------------------------------------------------------------------------

export function buildPaywallRecoveryText(
  input: PaywallRecoveryTemplateInput,
): string {
  const type = input.type || 'paywall_recovery_1';
  const formattedDate = input.generatedAt.toLocaleDateString('pt-BR');
  const baseFrontUrl = input.frontendUrl || 'https://applin.com.br';
  const campaignId = input.campaignId || '';
  const price = input.price || 'R$ 9,90';
  const pd = input.personalizedData;
  const personalizedText = buildPersonalizedText(pd);

  const isPaidCustomer = type.startsWith('paid_customer');
  const footerExplanation = isPaidCustomer
    ? `Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em ${formattedDate}.`
    : `Você recebeu este e-mail porque gerou uma versão otimizada do seu currículo na Applin em ${formattedDate}.`;

  const unsubscribeUrl =
    input.unsubscribeUrl ?? 'https://api.applin.com.br/email-campaigns/unsubscribe?token=invalid';

  const name = input.candidateName ? input.candidateName.split(' ')[0] : '';
  const salutation = name ? `Oi ${name},` : 'Oi,';

  const footer =
    `\n\n--------------------------------------------------\n` +
    `${footerExplanation}\n` +
    `Para cancelar inscrição: ${unsubscribeUrl}\n` +
    `Privacidade: https://applin.com.br/privacidade\n` +
    `© ${new Date().getFullYear()} Applin`;

  const signature = `\n\n— Genildo\nApplin | suporte@applin.com.br`;

  let body = '';

  if (type === 'paywall_recovery_1') {
    body =
      `${salutation}\n\n` +
      `Vi que você usou a Applin para adaptar seu currículo. A versão otimizada com as palavras-chave da vaga já está pronta.\n` +
      personalizedText +
      `Sua versão fica disponível por 7 dias. Ao desbloquear, você recebe o PDF final, o DOCX editável e o relatório ATS completo.\n\n` +
      `Acessar: ${input.checkoutUrl}\n\n` +
      `Qualquer dúvida, é só responder a este e-mail.` +
      signature;
  } else if (type === 'paywall_recovery_2') {
    body =
      `${salutation}\n\n` +
      `A maioria das empresas usa sistemas ATS para filtrar candidaturas automaticamente. O critério principal é a correspondência de palavras-chave.\n` +
      personalizedText +
      `O seu currículo já foi reescrito com as palavras-chave exatas desta vaga.\n\n` +
      `Acessar: ${input.checkoutUrl}\n\n` +
      `Se precisar de ajuda, é só responder.` +
      signature;
  } else if (type === 'paywall_recovery_3') {
    body =
      `${salutation}\n\n` +
      `A IA calculou o score de compatibilidade do seu currículo com a vaga.\n` +
      personalizedText +
      `O relatório completo está disponível:\n\n` +
      `Acessar: ${input.checkoutUrl}\n\n` +
      `Qualquer dúvida é só responder.` +
      signature;
  } else if (type === 'paywall_recovery_4') {
    body =
      `${salutation}\n\n` +
      `Seu currículo adaptado continua salvo.${pd ? ` Score: ${Math.round(pd.alignmentScore)}%.` : ''}\n\n` +
      `Acessar: ${input.checkoutUrl}\n\n` +
      `Qualquer dúvida é só responder.` +
      signature;
  } else if (type === 'paywall_recovery_5') {
    body =
      `${salutation}\n\n` +
      `Sua versão otimizada fica disponível por 7 dias. Amanhã, este acesso expira.\n` +
      personalizedText +
      `Último momento para acessar:\n\n` +
      `Acessar: ${input.checkoutUrl}\n\n` +
      `Sucesso na candidatura!` +
      signature;
  } else if (type === 'paid_customer_usage_check') {
    body =
      `${salutation}\n\n` +
      `Seu currículo otimizado está liberado. Você já usou em alguma candidatura?\n\n` +
      `Sim: ${baseFrontUrl}/feedback?id=${campaignId}&answer=yes\n` +
      `Não: ${baseFrontUrl}/feedback?id=${campaignId}&answer=no` +
      signature;
  } else if (type === 'paid_customer_feedback') {
    body =
      `${salutation}\n\n` +
      `O documento gerado ficou melhor que o original?\n\n` +
      `Muito melhor: ${baseFrontUrl}/feedback?id=${campaignId}&answer=much_better\n` +
      `Um pouco melhor: ${baseFrontUrl}/feedback?id=${campaignId}&answer=somewhat_better\n` +
      `Igual: ${baseFrontUrl}/feedback?id=${campaignId}&answer=equal\n` +
      `Pior: ${baseFrontUrl}/feedback?id=${campaignId}&answer=worse` +
      signature;
  } else if (type === 'paid_customer_testimonial_request') {
    body =
      `${salutation}\n\n` +
      `Vimos que você gostou do resultado. Toparia escrever 2-3 frases sobre a experiência?\n\n` +
      `Compartilhar: ${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial` +
      signature;
  } else if (type === 'paid_customer_repurchase_soft') {
    body =
      `${salutation}\n\n` +
      `O currículo foi calibrado para aquela vaga. Se encontrou outra oportunidade, leva 2 minutos para gerar uma nova versão.\n\n` +
      `Otimizar: ${baseFrontUrl}/canvas` +
      signature;
  } else if (type === 'paid_customer_reactivation') {
    body =
      `${salutation}\n\n` +
      `O mercado muda rápido. Quando encontrar a próxima oportunidade, estamos aqui.\n` +
      `${price}. Resultado em minutos.\n\n` +
      `Adaptar: ${baseFrontUrl}/canvas` +
      signature;
  }

  return body + footer;
}
