import {
  buildMasterLayoutHtml,
  buildBrandedCta,
  buildPlainCta,
  buildPersonalSignature,
  buildPaymentProviderNote,
  escapeHtml,
  getScoreColor,
} from './master-layout';
import type { KitDeliveryAttachmentMetadata } from '../mail.types';

// ---------------------------------------------------------------------------
// Interfaces
// ---------------------------------------------------------------------------

export interface MicroSaasDeliveryInput {
  to: string;
  resumeDownloadUrl: string;
  docxDownloadUrl?: string;
  jobDescription?: string;
  atsReport?: {
    alignmentScore: number;
    strengths: string[];
    attentionPoints: string[];
    improvements: { title: string; description: string }[];
    recommendations: string[];
  };
  offerId?: string;
  lang?: string;
}

export interface OrderCreatedEmailInput {
  to: string;
  orderId: string;
  orderPageUrl: string;
  paymentUrl?: string;
  lang?: string;
}

export interface PaymentConfirmationEmailInput {
  to: string;
  orderId: string;
  orderPageUrl: string;
  amount?: number;
  currency?: string;
  lang?: string;
}

export type KitDeliveryAttachment = KitDeliveryAttachmentMetadata;

export interface KitDeliveryEmailContent {
  attachments: KitDeliveryAttachment[];
  candidateName?: string;
  targetRole?: string;
  supportWhatsAppUrl?: string;
}

export interface LeadCaptureEmailInput {
  to: string;
  downloadUrl: string;
  canvasUrl: string;
  unsubscribeUrl?: string;
  lang?: string;
}

// ---------------------------------------------------------------------------
// 1. Entrega de Currículo (Confirmação de Pagamento & Arquivos)
// Modo: BRANDED_TRANSACTIONAL — pós-pagamento aprovado
// ---------------------------------------------------------------------------

export function buildMicroSaasDeliveryHtml(input: MicroSaasDeliveryInput): string {
  const isPdfOnly = input.offerId === 'PDF_ONLY' || input.offerId === 'resume_pdf';

  let atsReportBlock = '';

  if (input.atsReport) {
    const scoreColor = getScoreColor(input.atsReport.alignmentScore);
    const renderList = (items: string[]) =>
      items.map((i) => `<li style="margin-bottom: 6px; line-height: 1.5;">${escapeHtml(i)}</li>`).join('');
    const renderImprovements = (items: { title: string; description: string }[]) =>
      items
        .map(
          (i) =>
            `<li style="margin-bottom: 8px; line-height: 1.5;"><strong style="color: #112640;">${escapeHtml(i.title)}:</strong> ${escapeHtml(i.description)}</li>`,
        )
        .join('');

    atsReportBlock = `
      <div style="background-color: #f8fafc; border: 1px solid #edf2f7; border-radius: 8px; padding: 20px; margin: 24px 0;">
        <p style="margin: 0 0 12px 0; font-size: 15px; font-weight: 700; color: #112640; border-bottom: 1px solid #edf2f7; padding-bottom: 8px;">
          Relatório de Compatibilidade ATS
        </p>
        <div style="margin-bottom: 18px;">
          <span style="font-size: 28px; font-weight: 800; color: ${scoreColor}; letter-spacing: -0.5px;">${input.atsReport.alignmentScore}%</span>
          <span style="font-size: 14px; color: #51657e; margin-left: 8px; font-weight: 600;">Score de Alinhamento com a Vaga</span>
        </div>
        ${
          input.atsReport.strengths?.length
            ? `
        <div style="margin-bottom: 16px;">
          <p style="margin: 0 0 6px 0; font-size: 13px; font-weight: 700; color: #16a34a;">Pontos Fortes Identificados:</p>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #51657e;">${renderList(input.atsReport.strengths)}</ul>
        </div>`
            : ''
        }
        ${
          input.atsReport.attentionPoints?.length
            ? `
        <div style="margin-bottom: 16px;">
          <p style="margin: 0 0 6px 0; font-size: 13px; font-weight: 700; color: #d99a00;">Pontos de Atenção:</p>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #51657e;">${renderList(input.atsReport.attentionPoints)}</ul>
        </div>`
            : ''
        }
        ${
          input.atsReport.improvements?.length
            ? `
        <div style="margin-bottom: 16px;">
          <p style="margin: 0 0 6px 0; font-size: 13px; font-weight: 700; color: #0f9ea6;">Melhorias e Ajustes Aplicados:</p>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #51657e;">${renderImprovements(input.atsReport.improvements)}</ul>
        </div>`
            : ''
        }
        ${
          input.atsReport.recommendations?.length
            ? `
        <div>
          <p style="margin: 0 0 6px 0; font-size: 13px; font-weight: 700; color: #112640;">Recomendações para a Candidatura:</p>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #51657e;">${renderList(input.atsReport.recommendations)}</ul>
        </div>`
            : ''
        }
      </div>
    `;
  }

  const jobDescriptionBlock = input.jobDescription
    ? `
    <div style="background-color: #f8fafc; border-radius: 6px; padding: 14px 16px; margin: 20px 0; border: 1px solid #edf2f7;">
      <p style="font-size: 13px; margin: 0 0 6px 0; font-weight: 700; color: #112640;">Vaga Analisada:</p>
      <p style="font-size: 13px; color: #51657e; font-style: italic; margin: 0; line-height: 1.5;">
        "${escapeHtml(input.jobDescription.length > 400 ? input.jobDescription.substring(0, 400) + '...' : input.jobDescription)}"
      </p>
    </div>
  `
    : '';

  const docxCta = input.docxDownloadUrl
    ? buildBrandedCta(input.docxDownloadUrl, 'Baixar DOCX Editável', 'secondary')
    : '';

  const introText = isPdfOnly
    ? 'Seu pagamento foi confirmado. Seu currículo otimizado em PDF já está disponível para download.'
    : 'Seu pagamento foi confirmado com sucesso. Seus arquivos otimizados já estão prontos para download:';

  const bodyContent = `
    <p style="margin-bottom: 16px; font-size: 16px; font-weight: 700; color: #112640;">Olá,</p>
    <p style="color: #51657e; margin-bottom: 20px; line-height: 1.6;">
      ${introText}
    </p>
    <div style="margin: 28px 0; text-align: center;">
      ${buildBrandedCta(input.resumeDownloadUrl, 'Baixar Currículo em PDF')}
      ${docxCta}
    </div>
    <p style="font-size: 13px; color: #718096; text-align: center; margin-bottom: 24px;">
      Por segurança, seus links de download permanecem ativos durante 7 dias.
    </p>
    ${jobDescriptionBlock}
    ${atsReportBlock}
    <p style="font-size: 13px; color: #718096; margin-top: 24px; line-height: 1.6; border-top: 1px solid #edf2f7; padding-top: 16px;">
      Caso tenha alguma dúvida ou precise de suporte, basta responder diretamente a este e-mail.
    </p>
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'BRANDED_TRANSACTIONAL',
    preheader: isPdfOnly
      ? 'Seu currículo em PDF está pronto para download.'
      : 'Seus arquivos de currículo e análise ATS estão prontos para download.',
    bodyContent,
    footerExplanation: 'Você recebeu este e-mail porque efetuou uma compra na Applin.',
  });
}

export function buildMicroSaasDeliveryText(input: MicroSaasDeliveryInput): string {
  const isPdfOnly = input.offerId === 'PDF_ONLY' || input.offerId === 'resume_pdf';

  const greeting = isPdfOnly
    ? 'Olá,\n\nSeu pagamento foi confirmado com sucesso. Seu currículo otimizado em PDF está pronto para download.'
    : 'Olá,\n\nSeu pagamento foi confirmado com sucesso. Seus arquivos de currículo otimizados estão prontos para download.';

  const textParts = [
    greeting,
    `\nBaixar Currículo em PDF:\n${input.resumeDownloadUrl}`,
  ];

  if (input.docxDownloadUrl) {
    textParts.push(`\nBaixar DOCX Editável:\n${input.docxDownloadUrl}`);
  }

  textParts.push('\nObservação: Os links expiram em 7 dias por motivos de segurança.');

  if (input.atsReport) {
    textParts.push(`\n--- Relatório de Compatibilidade ATS ---`);
    textParts.push(`Score de Alinhamento: ${input.atsReport.alignmentScore}%`);

    if (input.atsReport.strengths?.length) {
      textParts.push('\nPontos Fortes:');
      input.atsReport.strengths.forEach((s) => textParts.push(`- ${s}`));
    }
    if (input.atsReport.attentionPoints?.length) {
      textParts.push('\nPontos de Atenção:');
      input.atsReport.attentionPoints.forEach((ap) => textParts.push(`- ${ap}`));
    }
    if (input.atsReport.improvements?.length) {
      textParts.push('\nMelhorias Implementadas:');
      input.atsReport.improvements.forEach((imp) => textParts.push(`- ${imp.title}: ${imp.description}`));
    }
    if (input.atsReport.recommendations?.length) {
      textParts.push('\nRecomendações:');
      input.atsReport.recommendations.forEach((r) => textParts.push(`- ${r}`));
    }
  }

  textParts.push('\n\nEquipe Applin\nsuporte@applin.com.br | applin.com.br');
  return textParts.join('\n');
}

// ---------------------------------------------------------------------------
// 2. Pedido Criado (Aguardando Pagamento)
// Modo: BRANDED_TRANSACTIONAL — usuário solicitou otimização
// ---------------------------------------------------------------------------

export function buildOrderCreatedHtml(input: OrderCreatedEmailInput): string {
  const bodyContent = `
    <p style="font-size: 16px; font-weight: 700; color: #112640; margin-bottom: 16px;">Seu pedido foi registrado</p>
    <p style="color: #51657e; margin-bottom: 24px; line-height: 1.6;">
      Seu currículo otimizado com IA está processado e pronto para liberação. Assim que o pagamento for concluído, seus arquivos e o relatório completo serão liberados imediatamente.
    </p>
    <div style="margin: 28px 0; text-align: center;">
      ${buildBrandedCta(input.orderPageUrl, 'Concluir Pagamento e Liberar Download')}
    </div>
    <p style="text-align: center; margin-bottom: 20px;">
      <a href="${input.orderPageUrl}" style="color: #51657e; text-decoration: underline; font-size: 14px; font-weight: 500;">Acessar página segura do pedido</a>
    </p>
    ${buildPaymentProviderNote(input.paymentUrl ?? input.orderPageUrl)}
    <p style="font-size: 13px; color: #718096; margin-top: 20px; line-height: 1.6;">
      Após o pagamento, seus arquivos de download estarão disponíveis na página do pedido e também serão enviados ao seu e-mail.
    </p>
    <p style="font-size: 13px; color: #a0aec0; margin-top: 12px;">
      Identificador do Pedido: ${escapeHtml(input.orderId)}
    </p>
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'BRANDED_TRANSACTIONAL',
    preheader: 'Seu pedido foi criado. Acesse sua página segura para liberar o currículo.',
    bodyContent,
    footerExplanation: 'Você recebeu este e-mail porque gerou um pedido de currículo na Applin.',
  });
}

export function buildOrderCreatedText(input: OrderCreatedEmailInput): string {
  return [
    'Seu pedido foi registrado na Applin.\n',
    'Seu currículo otimizado com IA está pronto para liberação. Assim que o pagamento for concluído, seus arquivos serão liberados automaticamente.\n',
    `Acessar página do pedido:\n${input.orderPageUrl}\n`,
    'Pagamento processado de forma segura pelo Mercado Pago.\n',
    `Identificador do Pedido: ${input.orderId}\n\n`,
    'Equipe Applin\nsuporte@applin.com.br | applin.com.br',
  ].join('\n');
}

// ---------------------------------------------------------------------------
// 3. Pagamento Confirmado (Iniciando Geração)
// Modo: BRANDED_TRANSACTIONAL — confirmação imediata
// ---------------------------------------------------------------------------

export function buildPaymentConfirmationHtml(input: PaymentConfirmationEmailInput): string {
  const amount =
    typeof input.amount === 'number'
      ? new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: input.currency ?? 'BRL',
        }).format(input.amount)
      : undefined;

  const bodyContent = `
    <p style="font-size: 16px; font-weight: 700; color: #112640; margin-bottom: 16px;">Pagamento confirmado</p>
    <p style="color: #51657e; margin-bottom: 16px; line-height: 1.6;">
      Recebemos a confirmação do seu pagamento com segurança. A geração e consolidação final dos seus arquivos já foi iniciada.
    </p>
    <p style="color: #51657e; margin-bottom: 24px; line-height: 1.6;">
      Você não precisa realizar nenhuma outra ação: assim que os arquivos forem processados, os links seguros de download serão entregues neste mesmo e-mail.
    </p>
    <div style="background-color: #f8fafc; border: 1px solid #edf2f7; border-radius: 6px; padding: 14px 16px; margin: 20px 0; font-size: 13px; color: #51657e;">
      <p style="margin: 0 0 4px 0;"><strong style="color: #112640;">Pedido:</strong> ${escapeHtml(input.orderId)}</p>
      ${amount ? `<p style="margin: 0;"><strong style="color: #112640;">Valor pago:</strong> ${escapeHtml(amount)}</p>` : ''}
    </div>
    ${buildPaymentProviderNote(input.orderPageUrl)}
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'BRANDED_TRANSACTIONAL',
    preheader: 'Pagamento confirmado com sucesso — gerando seus arquivos.',
    bodyContent,
    footerExplanation: 'Você recebeu este e-mail porque um pagamento foi aprovado na Applin.',
  });
}

export function buildPaymentConfirmationText(input: PaymentConfirmationEmailInput): string {
  return [
    'Pagamento confirmado na Applin.\n',
    'Recebemos seu pagamento com segurança e a geração dos seus arquivos já foi iniciada.',
    'Assim que estiverem prontos, enviaremos os links seguros para este mesmo e-mail.\n',
    `Acompanhe seu pedido: ${input.orderPageUrl}`,
    `Pedido: ${input.orderId}\n\n`,
    'Equipe Applin\nsuporte@applin.com.br | applin.com.br',
  ].join('\n');
}

// ---------------------------------------------------------------------------
// 4. Captura de Lead (Download de Template Gratuito)
// Modo: PERSONAL_PLAIN — foco em entregabilidade na aba Principal do Gmail
// ---------------------------------------------------------------------------

export function buildLeadCaptureHtml(input: LeadCaptureEmailInput): string {
  const bodyContent = `
    <p style="color: #112640;">Olá,</p>
    <p style="color: #112640;">Aqui está o modelo de currículo estruturado que você solicitou:</p>
    ${buildPlainCta(input.downloadUrl, 'Baixar Modelo de Currículo (DOCX)')}
    <p style="margin-top: 20px; font-size: 14px; color: #51657e; line-height: 1.6;">
      O modelo vem preenchido com dados de exemplo. Substitua pelas suas informações reais. Um ponto fundamental: sistemas de triagem como Gupy, Kenoby e Workday realizam leitura automática das palavras-chave da vaga antes de qualquer avaliação humana.
    </p>
    <p style="margin-top: 16px; font-size: 14px; color: #51657e; line-height: 1.6;">
      O template resolve a formatação visual, mas cada vaga exige termos específicos. Caso queira alinhar o texto do seu currículo diretamente a uma vaga em menos de 2 minutos, você pode usar nosso otimizador com IA:
    </p>
    ${buildPlainCta(input.canvasUrl, 'Adaptar meu currículo para uma vaga específica →')}
    ${buildPersonalSignature()}
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'PERSONAL_PLAIN',
    preheader: 'Aqui está o modelo de currículo que você solicitou.',
    bodyContent,
    footerExplanation: 'Você recebeu este e-mail porque solicitou um modelo de currículo na Applin.',
    unsubscribeUrl: input.unsubscribeUrl,
  });
}

export function buildLeadCaptureText(input: LeadCaptureEmailInput): string {
  const lines = [
    'Olá,\n',
    'Aqui está o modelo de currículo estruturado que você solicitou:\n',
    `Baixar Modelo (DOCX): ${input.downloadUrl}\n`,
    'O modelo vem preenchido com dados de exemplo. Substitua pelas suas informações reais. Lembre-se de que os sistemas de triagem (ATS) realizam leitura automática das palavras-chave da vaga.\n',
    'O template resolve a formatação, mas o conteúdo deve ser adaptado para cada vaga. Para otimizar seu currículo automaticamente com IA:\n',
    `Adaptar currículo: ${input.canvasUrl}\n\n`,
    '— Equipe Applin\nsuporte@applin.com.br | applin.com.br',
  ];

  if (input.unsubscribeUrl) {
    lines.push(
      `\n--------------------------------------------------\n` +
        `Você recebeu este e-mail porque solicitou um template de currículo na Applin.\n` +
        `Para cancelar o recebimento: ${input.unsubscribeUrl}\n` +
        `Privacidade: https://applin.com.br/privacidade\n` +
        `© ${new Date().getFullYear()} Applin`,
    );
  }

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// 5. Entrega de Kit de Carreira
// Modo: BRANDED_TRANSACTIONAL
// ---------------------------------------------------------------------------

export function buildKitDeliveryHtml(input: KitDeliveryEmailContent): string {
  const attachmentsHtml = input.attachments.map(({ label, filename, sizeBytes }) =>
    `<li style="margin-bottom: 8px;"><strong>${escapeHtml(label)}</strong> <span style="color:#718096;">(${escapeHtml(filename)}${sizeBytes ? `, ${Math.ceil(sizeBytes / 1024)} KB` : ''})</span></li>`).join('');
  const candidateName = input.candidateName?.trim();
  const greeting = candidateName ? `Olá, ${escapeHtml(candidateName)}.` : 'Olá.';
  const roleText = input.targetRole?.trim()
    ? ` para a posição de <strong>${escapeHtml(input.targetRole.trim())}</strong>`
    : '';
  const supportText = input.supportWhatsAppUrl
    ? `Ficou com alguma dúvida ou teve algum problema para abrir os arquivos? <a href="${escapeHtml(input.supportWhatsAppUrl)}" style="color:#51657e; text-decoration: underline;">Fale com o suporte pelo WhatsApp</a>.`
    : 'Ficou com alguma dúvida ou teve algum problema para abrir os arquivos? Responda a este e-mail e nossa equipe ajudará você.';

  const bodyContent = `
    <p style="font-size: 16px; font-weight: 700; color: #112640; margin-bottom: 16px;">${greeting}</p>
    <p style="color: #51657e; margin-bottom: 16px; line-height: 1.6;">Seu material${roleText} está pronto.</p>
    <p style="color: #51657e; margin-bottom: 20px; line-height: 1.6;">
      Todos os materiais liberados pelo seu plano foram gerados com sucesso e estão anexados a este e-mail:
    </p>
    <ul style="margin: 20px 0; padding-left: 20px; font-size: 15px; color: #51657e;">
      ${attachmentsHtml}
    </ul>
    <p style="font-size: 13px; color: #718096; margin-top: 24px; line-height: 1.6; border-top: 1px solid #edf2f7; padding-top: 16px;">
      ${supportText}
    </p>
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'BRANDED_TRANSACTIONAL',
    preheader: 'Seus materiais de carreira estão prontos para download.',
    bodyContent,
    footerExplanation: 'Você recebeu este e-mail porque adquiriu um pacote de materiais na Applin.',
  });
}

export function buildKitDeliveryText(input: KitDeliveryEmailContent): string {
  const attachmentsText = input.attachments.map(({ label, filename, sizeBytes }) => `${label}: ${filename}${sizeBytes ? ` (${Math.ceil(sizeBytes / 1024)} KB)` : ''}`).join('\n');
  const candidateName = input.candidateName?.trim();
  const greeting = candidateName ? `Olá, ${candidateName}.` : 'Olá.';
  const roleText = input.targetRole?.trim() ? ` para a posição de ${input.targetRole.trim()}` : '';
  const supportText = input.supportWhatsAppUrl
    ? `Ficou com alguma dúvida? Fale com o suporte pelo WhatsApp: ${input.supportWhatsAppUrl}`
    : 'Ficou com alguma dúvida? Responda a este e-mail e nossa equipe ajudará você.';
  return [
    greeting,
    `Seu material${roleText} está pronto na Applin.\n`,
    'Todos os materiais liberados pelo seu plano foram anexados a este e-mail:\n',
    attachmentsText,
    `\n${supportText}`,
    '\n\nEquipe Applin\nsuporte@applin.com.br | applin.com.br',
  ].join('\n');
}
