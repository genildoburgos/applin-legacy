import {
  buildMasterLayoutHtml,
  buildBrandedCta,
  buildPlainCta,
  buildPersonalSignature,
  buildMercadoPagoNote,
  escapeHtml,
  getScoreColor,
} from './master-layout';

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
}

export interface OrderCreatedEmailInput {
  to: string;
  orderId: string;
  orderPageUrl: string;
  paymentUrl: string;
}

export interface LeadCaptureEmailInput {
  to: string;
  downloadUrl: string;
  canvasUrl: string;
  unsubscribeUrl?: string;
}

// ---------------------------------------------------------------------------
// Entrega de Micro SaaS (Confirmação de Pagamento & Arquivos)
// Modo: BRANDED_TRANSACTIONAL — usuário já pagou
// ---------------------------------------------------------------------------

export function buildMicroSaasDeliveryHtml(input: MicroSaasDeliveryInput): string {
  let atsReportBlock = '';

  if (input.atsReport) {
    const scoreColor = getScoreColor(input.atsReport.alignmentScore);
    const renderList = (items: string[]) =>
      items.map(i => `<li style="margin-bottom: 4px;">${escapeHtml(i)}</li>`).join('');
    const renderImprovements = (items: { title: string; description: string }[]) =>
      items.map(i => `<li style="margin-bottom: 6px;"><strong>${escapeHtml(i.title)}:</strong> ${escapeHtml(i.description)}</li>`).join('');

    atsReportBlock = `
      <div style="background-color: #f7fafc; border: 1px solid #edf2f7; border-radius: 8px; padding: 20px; margin: 24px 0;">
        <p style="margin: 0 0 12px 0; font-size: 16px; font-weight: 600; color: #2d3748; border-bottom: 1px solid #edf2f7; padding-bottom: 8px;">
          Relatório de Compatibilidade ATS
        </p>
        <p style="margin: 0 0 16px 0;">
          <span style="font-size: 28px; font-weight: bold; color: ${scoreColor};">${input.atsReport.alignmentScore}%</span>
          <span style="font-size: 14px; color: #4a5568; margin-left: 8px;">Score de Alinhamento</span>
        </p>
        ${input.atsReport.strengths?.length ? `
        <div style="margin-bottom: 14px;">
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #2f855a;">Pontos Fortes:</p>
          <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #4a5568;">${renderList(input.atsReport.strengths)}</ul>
        </div>` : ''}
        ${input.atsReport.attentionPoints?.length ? `
        <div style="margin-bottom: 14px;">
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #c05621;">Pontos de Atenção:</p>
          <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #4a5568;">${renderList(input.atsReport.attentionPoints)}</ul>
        </div>` : ''}
        ${input.atsReport.improvements?.length ? `
        <div style="margin-bottom: 14px;">
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #2b6cb0;">Melhorias Implementadas:</p>
          <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #4a5568;">${renderImprovements(input.atsReport.improvements)}</ul>
        </div>` : ''}
        ${input.atsReport.recommendations?.length ? `
        <div>
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #4a5568;">Recomendações:</p>
          <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #4a5568;">${renderList(input.atsReport.recommendations)}</ul>
        </div>` : ''}
      </div>
    `;
  }

  const jobDescriptionBlock = input.jobDescription ? `
    <div style="background-color: #f7fafc; border-radius: 6px; padding: 14px 16px; margin: 20px 0;">
      <p style="font-size: 13px; margin: 0 0 6px 0; font-weight: 600;">Vaga analisada:</p>
      <p style="font-size: 13px; color: #4a5568; font-style: italic; margin: 0; line-height: 1.5;">
        "${escapeHtml(input.jobDescription.length > 500 ? input.jobDescription.substring(0, 500) + '...' : input.jobDescription)}"
      </p>
    </div>
  ` : '';

  const docxCta = input.docxDownloadUrl
    ? buildBrandedCta(input.docxDownloadUrl, 'Baixar DOCX', 'secondary')
    : '';

  const bodyContent = `
    <p style="margin-bottom: 16px;">Olá!</p>
    <p style="color: #4a5568; margin-bottom: 20px;">
      Seu pagamento foi confirmado. Seus arquivos estão prontos:
    </p>
    <div style="margin: 24px 0; text-align: center;">
      ${buildBrandedCta(input.resumeDownloadUrl, 'Baixar Currículo PDF')}
      ${docxCta}
    </div>
    <p style="font-size: 13px; color: #718096; text-align: center; margin-bottom: 24px;">
      Os links expiram em 7 dias por segurança.
    </p>
    ${jobDescriptionBlock}
    ${atsReportBlock}
    <p style="font-size: 14px; color: #718096; margin-top: 20px;">
      Se precisar de ajuda ou acionar sua garantia de 7 dias, basta responder a este e-mail.
    </p>
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'BRANDED_TRANSACTIONAL',
    preheader: 'Pagamento confirmado — seus arquivos estão prontos para download.',
    bodyContent,
    footerExplanation: 'Você recebeu este e-mail porque efetuou uma compra na Applin.',
  });
}

export function buildMicroSaasDeliveryText(input: MicroSaasDeliveryInput): string {
  const textParts = [
    'Olá!\n\nSeu pagamento foi confirmado. Seus arquivos estão prontos para download.',
    `\nBaixar Currículo em PDF: ${input.resumeDownloadUrl}`,
  ];
  if (input.docxDownloadUrl) {
    textParts.push(`Baixar Versão DOCX: ${input.docxDownloadUrl}`);
  }
  if (input.atsReport) {
    textParts.push(`\nScore de Alinhamento ATS: ${input.atsReport.alignmentScore}%`);
    if (input.atsReport.strengths?.length) {
      textParts.push('\nPontos Fortes:');
      input.atsReport.strengths.forEach(s => textParts.push(`- ${s}`));
    }
    if (input.atsReport.attentionPoints?.length) {
      textParts.push('\nPontos de Atenção:');
      input.atsReport.attentionPoints.forEach(ap => textParts.push(`- ${ap}`));
    }
    if (input.atsReport.improvements?.length) {
      textParts.push('\nMelhorias Implementadas:');
      input.atsReport.improvements.forEach(imp => textParts.push(`- ${imp.title}: ${imp.description}`));
    }
    if (input.atsReport.recommendations?.length) {
      textParts.push('\nRecomendações:');
      input.atsReport.recommendations.forEach(r => textParts.push(`- ${r}`));
    }
  }
  textParts.push('\n\nEquipe Applin\nsuporte@applin.com.br | applin.com.br');
  return textParts.join('\n');
}

// ---------------------------------------------------------------------------
// Pedido Criado (Aguardando Pagamento)
// Modo: BRANDED_TRANSACTIONAL — ação explícita do usuário
// ---------------------------------------------------------------------------

export function buildOrderCreatedHtml(input: OrderCreatedEmailInput): string {
  const bodyContent = `
    <p style="font-weight: 600; margin-bottom: 16px;">Seu pedido foi criado</p>
    <p style="color: #4a5568; margin-bottom: 24px;">
      Seu currículo otimizado está quase pronto. Após o pagamento, seus arquivos serão liberados automaticamente.
    </p>
    <div style="margin: 24px 0; text-align: center;">
      ${buildBrandedCta(input.paymentUrl, 'Ir para o pagamento')}
    </div>
    <p style="text-align: center; margin-bottom: 20px;">
      <a href="${input.orderPageUrl}" style="color: #4a5568; text-decoration: underline; font-size: 14px;">Acessar página de download</a>
    </p>
    ${buildMercadoPagoNote()}
    <p style="font-size: 14px; color: #718096; margin-top: 20px;">
      Após pagar, volte à sua página de download — seus arquivos serão liberados automaticamente.
    </p>
    <p style="font-size: 13px; color: #a0aec0; margin-top: 12px;">
      Pedido: ${escapeHtml(input.orderId)}
    </p>
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'BRANDED_TRANSACTIONAL',
    preheader: 'Seu pedido foi criado. Acesse sua página para liberar os arquivos.',
    bodyContent,
    footerExplanation: 'Você recebeu este e-mail porque gerou um pedido na Applin.',
  });
}

export function buildOrderCreatedText(input: OrderCreatedEmailInput): string {
  return [
    'Seu pedido foi criado.\n',
    'Seu currículo otimizado está quase pronto. Após o pagamento, seus arquivos serão liberados automaticamente.\n',
    `Ir para o pagamento: ${input.paymentUrl}`,
    `Acessar página de download: ${input.orderPageUrl}\n`,
    'Após pagar, volte à sua página de download — seus arquivos serão liberados automaticamente.\n',
    `Pedido: ${input.orderId}\n\n`,
    'Equipe Applin\nsuporte@applin.com.br | applin.com.br',
  ].join('\n');
}

// ---------------------------------------------------------------------------
// Captura de Lead (Template DOCX)
// Modo: PERSONAL_PLAIN — é marketing/lead gen, precisa ir para Principal
// ---------------------------------------------------------------------------

export function buildLeadCaptureHtml(input: LeadCaptureEmailInput): string {
  const bodyContent = `
    <p>Olá!</p>
    <p>Aqui está o modelo de currículo limpo e estruturado:</p>
    ${buildPlainCta(input.downloadUrl, 'Baixar Template (DOCX)')}
    <p style="margin-top: 20px; font-size: 14px; color: #4a5568;">
      O modelo já vem preenchido com dados fictícios de um candidato-exemplo (nome, cargo, experiências). Substitua pelas suas informações — mas atenção: só trocar os dados não garante nada. O texto também precisa conter as palavras-chave da vaga específica que você está mirando, senão o filtro automático pode descartar o currículo mesmo com a formatação correta.
    </p>
    <p style="margin-top: 24px;"><strong>Um dado sobre candidaturas:</strong></p>
    <p>Empresas como Itaú, Magazine Luiza e Ambev usam sistemas ATS para triagem automática. Esses filtros comparam o texto do seu currículo com a descrição da vaga — e eliminam cerca de 75% dos candidatos antes que um recrutador veja.</p>
    <p>O template que você baixou resolve a formatação. Mas o conteúdo precisa mudar para cada vaga. A Applin faz isso automaticamente: insere as palavras-chave certas no texto do seu currículo em menos de 2 minutos.</p>
    ${buildPlainCta(input.canvasUrl, 'Adaptar meu currículo para uma vaga →')}
    ${buildPersonalSignature()}
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'PERSONAL_PLAIN',
    preheader: 'Aqui está o modelo de currículo que você solicitou.',
    bodyContent,
    footerExplanation: 'Você recebeu este e-mail porque solicitou um template de currículo na Applin.',
    unsubscribeUrl: input.unsubscribeUrl,
  });
}

export function buildLeadCaptureText(input: LeadCaptureEmailInput): string {
  const lines = [
    'Olá!\n\nAqui está o modelo de currículo limpo e estruturado:\n',
    `Baixar Template (DOCX): ${input.downloadUrl}\n`,
    'O modelo já vem com dados fictícios de um candidato-exemplo. Substitua pelas suas informações — mas atenção: só trocar os dados não é suficiente. O texto precisa ter as palavras-chave da vaga que você está mirando.\n',
    'Um dado sobre candidaturas:',
    'Empresas como Itaú, Magazine Luiza e Ambev usam ATS para triagem automática. Cerca de 75% dos candidatos são eliminados antes que um recrutador veja.\n',
    'O template resolve a formatação. Mas o conteúdo precisa mudar para cada vaga. A Applin faz isso automaticamente em menos de 2 minutos.\n',
    `Adaptar meu currículo: ${input.canvasUrl}\n\n`,
    '— Equipe Applin\nsuporte@applin.com.br | applin.com.br',
  ];

  if (input.unsubscribeUrl) {
    lines.push(
      `\n--------------------------------------------------\n` +
      `Você recebeu este e-mail porque solicitou um template de currículo na Applin.\n` +
      `Para cancelar inscrição: ${input.unsubscribeUrl}\n` +
      `Privacidade: https://applin.com.br/privacidade\n` +
      `© ${new Date().getFullYear()} Applin`
    );
  }

  return lines.join('\n');
}
