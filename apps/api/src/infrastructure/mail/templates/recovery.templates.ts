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
  /** Idioma do e-mail para tradução do footer ('pt' | 'en' | 'es') */
  lang?: string;
  offerCode?: string;
}

// ---------------------------------------------------------------------------
// Helpers internos
// ---------------------------------------------------------------------------

/**
 * Renderiza dados personalizados como texto inline.
 * Usado APENAS nos emails 1, 3 e 5 (para evitar repetição).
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
  lang?: string,
): string {
  const name = candidateName?.split(' ')[0];
  const prefix = name ? `${name}, ` : '';
  const cap = (text: string): string =>
    prefix ? text : text.charAt(0).toUpperCase() + text.slice(1);

  const l = lang === 'en' ? 'en' : lang === 'es' ? 'es' : 'pt';
  const subjects = {
    pt: {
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
    },
    en: {
      paywall_recovery_1: 'the AI found 3 adjustments for your resume',
      paywall_recovery_2: 'how automatic filters analyze your resume',
      paywall_recovery_3: 'your compatibility score is ready',
      paywall_recovery_4: 'your edited resume is saved here',
      paywall_recovery_5: 'reminder about your resume',
      paid_customer_usage_check: 'have you used your resume for any job yet?',
      paid_customer_feedback: 'how was your experience with the resume?',
      paid_customer_testimonial_request: 'can I share your experience?',
      paid_customer_repurchase_soft: 'need another version of the resume?',
      paid_customer_reactivation: 'can I help with the next job?',
    },
    es: {
      paywall_recovery_1: 'la IA encontró 3 ajustes en tu currículum',
      paywall_recovery_2: 'cómo los filtros automáticos analizan tu currículum',
      paywall_recovery_3: 'tu puntuación de compatibilidad está lista',
      paywall_recovery_4: 'tu currículum editado está guardado aquí',
      paywall_recovery_5: 'recordatorio sobre tu currículum',
      paid_customer_usage_check: '¿ya usaste tu currículum en alguna oferta?',
      paid_customer_feedback: '¿cómo fue tu experiencia con el currículum?',
      paid_customer_testimonial_request: '¿puedo compartir tu experiencia?',
      paid_customer_repurchase_soft: '¿necesitas otra versión del currículum?',
      paid_customer_reactivation: '¿puedo ayudarte con la próxima oferta?',
    }
  };

  const text = (subjects[l] as any)[type] || subjects[l]['paywall_recovery_1'];
  return `${prefix}${cap(text)}`;
}

// ---------------------------------------------------------------------------
// HTML Builder
// Modo: PERSONAL_PLAIN — Todos os recovery/campanha usam este modo.
//
// Arco narrativo:
//   1: Curiosidade (resultado pronto)
//   2: Educação (como ATS funciona)
//   3: Prova numérica (score + dados pessoais)
//   4: Lembrete leve + insight de timing
//   5: Expiração honesta + desapego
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
  const baseFrontUrl = input.frontendUrl || process.env.FRONTEND_URL || 'https://applin.com.br';
  const campaignId = input.campaignId || '';
  const isPdfOnly = input.offerCode === 'PDF_ONLY';
  let bodyContent = '';

  // -------------------------------------------------------------------------
  // Recovery 1 — CURIOSIDADE
  // Ângulo: Resultado pronto + curiosidade sobre o que mudou
  // Dados personalizados: SIM (primeira vez que vê)
  // -------------------------------------------------------------------------
  if (type === 'paywall_recovery_1') {
    const filesText = isPdfOnly
      ? 'O seu currículo em PDF está pronto para download. (Nota: esta opção de R$ 9,90 inclui apenas o PDF final, não inclui DOCX editável nem relatório completo).'
      : 'O PDF final, a versão DOCX editável e o relatório completo estão prontos para download.';
    const btnText = isPdfOnly ? 'Finalizar meu PDF por R$ 9,90 →' : 'Acessar meu currículo completo por R$ 19 →';
    bodyContent = `
      <p>${salutation}</p>
      <p>Vi que você usou a Applin para adaptar seu currículo. A análise identificou ajustes que podem melhorar sua posição na triagem automática.</p>
      ${buildPersonalizedBlock(pd)}
      <p>${filesText}</p>
      ${buildPlainCta(input.checkoutUrl, btnText)}
      <p>Se tiver dúvidas sobre o que foi alterado, responde aqui que explico.</p>
      ${buildPersonalSignature()}
    `;

  // -------------------------------------------------------------------------
  // Recovery 2 — EDUCAÇÃO
  // Ângulo: Como o ATS funciona + por que importa
  // Dados personalizados: NÃO (foco em educação genérica)
  // -------------------------------------------------------------------------
  } else if (type === 'paywall_recovery_2') {
    const pd = input.personalizedData;
    const vagaTitulo = pd?.jobTitle ? escapeHtml(pd.jobTitle) : 'seu interesse';
    bodyContent = `
      <p>${salutation}</p>
      <p>Quando você se candidata em uma empresa média ou grande, seu currículo passa por um filtro chamado ATS antes de qualquer humano ver. Pra vaga de <strong>${vagaTitulo}</strong>, esse filtro compara o texto do seu currículo com a descrição — palavra por palavra.</p>
      <p>Se as palavras-chave não batem, o currículo é descartado automaticamente, não importa se você tem a experiência certa.</p>
      <p>A versão que geramos pra essa vaga já inclui os termos que o sistema espera encontrar. Se quiser ver exatamente o que mudou:</p>
      ${buildPlainCta(input.checkoutUrl, 'Ver o que a IA ajustou →')}
      ${buildPersonalSignature()}
    `;

  // -------------------------------------------------------------------------
  // Recovery 3 — PROVA NUMÉRICA
  // Ângulo: Score como evidência tangível + relatório detalhado
  // Dados personalizados: SIM (gancho principal deste email)
  // -------------------------------------------------------------------------
  } else if (type === 'paywall_recovery_3') {
    const filesText = isPdfOnly
      ? 'O resultado mapeia exatamente onde você está forte e o que está puxando seu score pra baixo. Você pode baixar a versão final em PDF por apenas R$ 9,90.'
      : 'O resultado mapeia exatamente onde você está forte e o que está puxando seu score pra baixo. O relatório completo detalha quais termos foram inseridos, quais seções foram reescritas e como ficou o posicionamento final.';
    const btnText = isPdfOnly ? 'Desbloquear PDF por R$ 9,90 →' : 'Ver meu relatório completo →';
    bodyContent = `
      <p>${salutation}</p>
      <p>A IA calculou a compatibilidade entre o seu currículo e a vaga que você informou.</p>
      ${buildPersonalizedBlock(pd)}
      <p>${filesText}</p>
      ${buildPlainCta(input.checkoutUrl, btnText)}
      <p>Boa sorte na candidatura.</p>
      ${buildPersonalSignature()}
    `;

  // -------------------------------------------------------------------------
  // Recovery 4 — LEMBRETE + INSIGHT DE TIMING
  // Ângulo: Ainda salvo + quem age rápido tem vantagem
  // Dados personalizados: NÃO (apenas score inline se disponível)
  // -------------------------------------------------------------------------
  } else if (type === 'paywall_recovery_4') {
    const scoreNote = pd ? ` O score ficou em <strong>${Math.round(pd.alignmentScore)}%</strong>.` : '';
    const btnText = isPdfOnly ? 'Baixar PDF por R$ 9,90 →' : 'Baixar meus arquivos completos →';
    bodyContent = `
      <p>${salutation}</p>
      <p>Seu currículo adaptado continua salvo.${scoreNote}</p>
      <p>Uma coisa que observamos: candidatos que enviam o currículo otimizado nas primeiras 48h após a publicação da vaga têm mais visibilidade — simplesmente porque a maioria demora mais.</p>
      <p>Se a vaga ainda está aberta, vale acessar:</p>
      ${buildPlainCta(input.checkoutUrl, btnText)}
      ${buildPersonalSignature()}
    `;

  // -------------------------------------------------------------------------
  // Recovery 5 — EXPIRAÇÃO + DESAPEGO
  // Ângulo: Urgência real (expiração) + "sem problema se não quiser"
  // Dados personalizados: SIM (último resumo para quem não viu antes)
  // -------------------------------------------------------------------------
  } else if (type === 'paywall_recovery_5') {
    const btnText = isPdfOnly ? 'Baixar PDF por R$ 9,90 antes que expire →' : 'Acessar antes que expire →';
    bodyContent = `
      <p>${salutation}</p>
      <p>Passando só para avisar: sua versão otimizada expira amanhã. Depois disso, o link deixa de funcionar e os arquivos são removidos.</p>
      ${buildPersonalizedBlock(pd)}
      <p>Se decidir acessar, tudo está aqui:</p>
      ${buildPlainCta(input.checkoutUrl, btnText)}
      <p>Se não faz sentido agora, sem problema. Desejo sucesso na sua candidatura de qualquer forma.</p>
      ${buildPersonalSignature()}
    `;

  // -------------------------------------------------------------------------
  // Paid Customer — Usage Check (D+3)
  // -------------------------------------------------------------------------
  } else if (type === 'paid_customer_usage_check') {
    bodyContent = `
      <p>${salutation}</p>
      <p>Seu currículo otimizado está liberado. Queria saber: você já conseguiu usar em alguma candidatura?</p>
      <p>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=yes" style="color: #1a0dab; text-decoration: underline; margin-right: 16px;">Sim, já usei</a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=no" style="color: #1a0dab; text-decoration: underline;">Ainda não</a>
      </p>
      <p style="font-size: 13px; color: #718096;">Só curiosidade — não vou te vender nada aqui.</p>
      ${buildPersonalSignature()}
    `;

  // -------------------------------------------------------------------------
  // Paid Customer — Feedback (D+7)
  // -------------------------------------------------------------------------
  } else if (type === 'paid_customer_feedback') {
    const pd = input.personalizedData;
    const vagaTitulo = pd?.jobTitle ? escapeHtml(pd.jobTitle) : 'seu interesse';
    bodyContent = `
      <p>${salutation}</p>
      <p>Quero entender se o currículo que geramos pra vaga de <strong>${vagaTitulo}</strong> ficou bom mesmo. Comparando com o original, como você classificaria?</p>
      <p><a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=much_better" style="color: #1a0dab; text-decoration: underline;">Muito melhor</a></p>
      <p><a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=somewhat_better" style="color: #1a0dab; text-decoration: underline;">Um pouco melhor</a></p>
      <p><a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=equal" style="color: #1a0dab; text-decoration: underline;">Igual</a></p>
      <p><a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=worse" style="color: #1a0dab; text-decoration: underline;">Pior</a></p>
      <p style="font-size: 13px; color: #718096;">1 clique, leva 2 segundos. Uso pra melhorar o sistema.</p>
      ${buildPersonalSignature()}
    `;

  // -------------------------------------------------------------------------
  // Paid Customer — Testimonial Request (D+10)
  // -------------------------------------------------------------------------
  } else if (type === 'paid_customer_testimonial_request') {
    bodyContent = `
      <p>${salutation}</p>
      <p>Vi que o resultado ficou bom. Fico feliz que funcionou.</p>
      <p>Tenho um pedido: <strong>toparia escrever 2–3 frases sobre como foi?</strong> Pode ser anônimo se preferir.</p>
      ${buildPlainCta(`${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial`, 'Deixar meu feedback →')}
      ${buildPersonalSignature()}
    `;

  // -------------------------------------------------------------------------
  // Paid Customer — Repurchase Soft (D+21)
  // Ângulo: Diferença TÉCNICA entre vagas (números concretos)
  // -------------------------------------------------------------------------
  } else if (type === 'paid_customer_repurchase_soft') {
    bodyContent = `
      <p>${salutation}</p>
      <p>O currículo que você gerou foi calibrado especificamente para aquela vaga — palavras-chave, ordem das experiências, posicionamento.</p>
      <p>Um detalhe importante: um currículo com score 85% pra vaga de "Atendente" pode cair pra 45% numa vaga de "Analista Financeiro" — mesmo currículo, mesma empresa, mas cada vaga busca palavras completamente diferentes no ATS.</p>
      <p>Se encontrou outra oportunidade, leva menos de 2 minutos para gerar uma nova versão:</p>
      ${buildPlainCta(`${baseFrontUrl}/canvas`, 'Otimizar para nova vaga →')}
      ${buildPersonalSignature()}
    `;

  // -------------------------------------------------------------------------
  // Paid Customer — Reactivation (D+45)
  // Ângulo: Empatia + temporalidade do mercado (EMOCIONAL)
  // -------------------------------------------------------------------------
  } else if (type === 'paid_customer_reactivation') {
    bodyContent = `
      <p>${salutation}</p>
      <p>Busca de emprego é um processo longo. Se você ainda não fechou uma posição, saiba que a média no Brasil é de 30+ candidaturas antes de uma contratação. É normal.</p>
      <p>Uma vantagem que você tem: as vagas novas pedem habilidades ligeiramente diferentes das de 30 dias atrás. Um currículo atualizado para a vaga certa se destaca justamente porque a maioria dos candidatos envia o mesmo PDF genérico.</p>
      <p>Quando encontrar a próxima oportunidade:</p>
      ${buildPlainCta(`${baseFrontUrl}/canvas`, 'Adaptar para nova vaga →')}
      ${buildPersonalSignature()}
    `;
  }

  return buildMasterLayoutHtml({
    layoutMode: 'PERSONAL_PLAIN',
    bodyContent,
    footerExplanation,
    unsubscribeUrl,
    lang: input.lang,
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
  const pd = input.personalizedData;
  const isPdfOnly = input.offerCode === 'PDF_ONLY';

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

  const signature = `\n\nGenildo\nApplin | suporte@applin.com.br`;

  let body = '';

  if (type === 'paywall_recovery_1') {
    const filesText = isPdfOnly
      ? 'O seu currículo em PDF está pronto para download. (Nota: esta opção de R$ 9,90 inclui apenas o PDF final, não inclui DOCX editável nem relatório completo).'
      : 'O PDF final, a versão DOCX editável e o relatório completo estão prontos para download.';
    const btnText = isPdfOnly ? 'Finalizar meu PDF por R$ 9,90' : 'Acessar meu currículo completo por R$ 19';
    body =
      `${salutation}\n\n` +
      `Vi que você usou a Applin para adaptar seu currículo. A análise identificou ajustes que podem melhorar sua posição na triagem automática.\n` +
      buildPersonalizedText(pd) +
      `${filesText}\n\n` +
      `${btnText}: ${input.checkoutUrl}\n\n` +
      `Se tiver dúvidas sobre o que foi alterado, responde aqui que explico.` +
      signature;
  } else if (type === 'paywall_recovery_2') {
    const vagaTitulo = pd?.jobTitle ? pd.jobTitle : 'seu interesse';
    body =
      `${salutation}\n\n` +
      `Quando você se candidata em uma empresa média ou grande, seu currículo passa por um filtro chamado ATS antes de qualquer humano ver. Pra vaga de ${vagaTitulo}, esse filtro compara o texto do seu currículo com a descrição — palavra por palavra.\n\n` +
      `Se as palavras-chave não batem, o currículo é descartado automaticamente, não importa se você tem a experiência certa.\n\n` +
      `A versão que geramos pra essa vaga já inclui os termos que o sistema espera encontrar.\n\n` +
      `Ver o que mudou: ${input.checkoutUrl}` +
      signature;
  } else if (type === 'paywall_recovery_3') {
    const filesText = isPdfOnly
      ? 'O resultado mapeia exatamente onde você está forte e o que está puxando seu score pra baixo. Você pode baixar a versão final em PDF por apenas R$ 9,90.'
      : 'O resultado mapeia exatamente onde você está forte e o que está puxando seu score pra baixo. O relatório completo detalha quais termos foram inseridos, quais seções foram reescritas e como ficou o posicionamento final.';
    const btnText = isPdfOnly ? 'Desbloquear PDF por R$ 9,90' : 'Ver meu relatório completo';
    body =
      `${salutation}\n\n` +
      `A IA calculou a compatibilidade entre o seu currículo e a vaga.\n` +
      buildPersonalizedText(pd) +
      `${filesText}\n\n` +
      `${btnText}: ${input.checkoutUrl}\n\n` +
      `Boa sorte na candidatura.` +
      signature;
  } else if (type === 'paywall_recovery_4') {
    const scoreNote = pd ? ` Score: ${Math.round(pd.alignmentScore)}%.` : '';
    const btnText = isPdfOnly ? 'Baixar PDF por R$ 9,90' : 'Baixar meus arquivos completos';
    body =
      `${salutation}\n\n` +
      `Seu currículo adaptado continua salvo.${scoreNote}\n\n` +
      `Uma coisa que observamos: candidatos que enviam nas primeiras 48h após a publicação da vaga têm mais visibilidade — porque a maioria demora mais.\n\n` +
      `${btnText}: ${input.checkoutUrl}` +
      signature;
  } else if (type === 'paywall_recovery_5') {
    const btnText = isPdfOnly ? 'Baixar PDF por R$ 9,90 antes que expire' : 'Acessar antes que expire';
    body =
      `${salutation}\n\n` +
      `Passando só para avisar: sua versão otimizada expira amanhã. Depois disso, o link deixa de funcionar.\n` +
      buildPersonalizedText(pd) +
      `${btnText}: ${input.checkoutUrl}\n\n` +
      `Se não faz sentido agora, sem problema. Sucesso na sua candidatura de qualquer forma.` +
      signature;
  } else if (type === 'paid_customer_usage_check') {
    body =
      `${salutation}\n\n` +
      `Seu currículo otimizado está liberado. Queria saber: você já conseguiu usar em alguma candidatura?\n\n` +
      `Sim: ${baseFrontUrl}/feedback?id=${campaignId}&answer=yes\n` +
      `Não: ${baseFrontUrl}/feedback?id=${campaignId}&answer=no\n\n` +
      `Só curiosidade — não vou te vender nada aqui.` +
      signature;
  } else if (type === 'paid_customer_feedback') {
    const vagaTitulo = pd?.jobTitle ? pd.jobTitle : 'seu interesse';
    body =
      `${salutation}\n\n` +
      `Quero entender se o currículo que geramos pra vaga de ${vagaTitulo} ficou bom mesmo. Comparando com o original, como você classificaria?\n\n` +
      `Muito melhor: ${baseFrontUrl}/feedback?id=${campaignId}&answer=much_better\n` +
      `Um pouco melhor: ${baseFrontUrl}/feedback?id=${campaignId}&answer=somewhat_better\n` +
      `Igual: ${baseFrontUrl}/feedback?id=${campaignId}&answer=equal\n` +
      `Pior: ${baseFrontUrl}/feedback?id=${campaignId}&answer=worse\n\n` +
      `1 clique, leva 2 segundos. Uso pra melhorar o sistema.` +
      signature;
  } else if (type === 'paid_customer_testimonial_request') {
    body =
      `${salutation}\n\n` +
      `Vi que o resultado ficou bom. Fico feliz.\n\n` +
      `Toparia escrever 2-3 frases sobre como foi? Pode ser anônimo.\n\n` +
      `Deixar feedback: ${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial` +
      signature;
  } else if (type === 'paid_customer_repurchase_soft') {
    body =
      `${salutation}\n\n` +
      `O currículo que você gerou foi calibrado para aquela vaga específica.\n\n` +
      `Um detalhe: um currículo com score 85% para "Analista de Marketing" pode ter 45% para "Growth Hacker" na mesma empresa. O ATS analisa termos específicos de cada posição.\n\n` +
      `Se encontrou outra oportunidade: ${baseFrontUrl}/canvas` +
      signature;
  } else if (type === 'paid_customer_reactivation') {
    body =
      `${salutation}\n\n` +
      `Busca de emprego é longa. A média no Brasil é de 30+ candidaturas antes de uma contratação. É normal.\n\n` +
      `Vantagem: as vagas novas pedem coisas diferentes das de 30 dias atrás. Um currículo atualizado se destaca.\n\n` +
      `Quando encontrar a próxima: ${baseFrontUrl}/canvas` +
      signature;
  }

  return body + footer;
}
