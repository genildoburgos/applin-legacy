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
}

// ---------------------------------------------------------------------------
// Helpers internos
// ---------------------------------------------------------------------------

function buildMercadoPagoBlock(): string {
  return `
    <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; margin: 20px 0;">
      <p style="margin: 0; font-size: 13px; color: #4a5568; line-height: 1.6;">
        &#128274; Pagamento processado pelo <strong>Mercado Pago</strong>, uma das maiores plataformas de pagamento da América Latina.
      </p>
    </div>
  `;
}

/** Escapa HTML para campos dinâmicos */
function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getScoreColor(score: number): string {
  if (score >= 70) return '#48bb78';
  if (score >= 50) return '#ecc94b';
  return '#f56565';
}

function buildTransactionalLayout(
  preheaderText: string,
  bodyContent: string,
  footerExplanation: string,
): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">

      <!-- Preheader oculto -->
      <span style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${preheaderText}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</span>

      <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
        <img src="cid:logo-full" alt="Applin — Currículo otimizado com IA" height="38" style="display: block; margin: 0 auto; height: 38px; border: 0;" />
      </div>

      ${bodyContent}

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

// ---------------------------------------------------------------------------
// Entrega de Micro SaaS (Confirmação de Pagamento & Arquivos)
// ---------------------------------------------------------------------------

export function buildMicroSaasDeliveryHtml(input: MicroSaasDeliveryInput): string {
  const preheader = 'Seu pagamento foi confirmado e seus arquivos de alta performance estão prontos para download.';
  let atsReportBlock = '';

  if (input.atsReport) {
    const scoreColor = getScoreColor(input.atsReport.alignmentScore);
    const renderList = (items: string[]) =>
      items.map(i => `<li style="margin-bottom: 4px;">${escapeHtml(i)}</li>`).join('');
    const renderImprovements = (items: {title: string; description: string}[]) =>
      items.map(i => `<li style="margin-bottom: 6px;"><strong>${escapeHtml(i.title)}:</strong> ${escapeHtml(i.description)}</li>`).join('');

    atsReportBlock = `
      <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 24px 0;">
        <h3 style="margin-top: 0; color: #2d3748; font-size: 18px; border-bottom: 1px solid #edf2f7; padding-bottom: 8px;">
          Relatório de Compatibilidade (ATS Score)
        </h3>

        <div style="margin: 16px 0;">
          <div style="font-size: 32px; font-weight: bold; color: ${scoreColor}; margin-right: 12px; display: inline-block;">
            ${input.atsReport.alignmentScore}%
          </div>
          <div style="font-weight: bold; color: #4a5568; display: inline-block; vertical-align: middle; margin-left: 8px;">
            Score de Alinhamento
          </div>
        </div>

        ${input.atsReport.strengths && input.atsReport.strengths.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h4 style="margin: 0 0 6px 0; color: #2f855a; font-size: 14px;">- Pontos Fortes:</h4>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
            ${renderList(input.atsReport.strengths)}
          </ul>
        </div>
        ` : ''}

        ${input.atsReport.attentionPoints && input.atsReport.attentionPoints.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h4 style="margin: 0 0 6px 0; color: #c05621; font-size: 14px;">- Pontos de Atenção:</h4>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
            ${renderList(input.atsReport.attentionPoints)}
          </ul>
        </div>
        ` : ''}

        ${input.atsReport.improvements && input.atsReport.improvements.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h4 style="margin: 0 0 6px 0; color: #2b6cb0; font-size: 14px;">- Melhorias Implementadas:</h4>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
            ${renderImprovements(input.atsReport.improvements)}
          </ul>
        </div>
        ` : ''}

        ${input.atsReport.recommendations && input.atsReport.recommendations.length > 0 ? `
        <div>
          <h4 style="margin: 0 0 6px 0; color: #4a5568; font-size: 14px;">- Recomendações Extras:</h4>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
            ${renderList(input.atsReport.recommendations)}
          </ul>
        </div>
        ` : ''}
      </div>
    `;
  }

  const jobDescriptionBlock = input.jobDescription ? `
    <div style="background-color: #fffaf0; border: 1px solid #feebc8; border-radius: 8px; padding: 16px; margin: 24px 0;">
      <p style="font-size: 14px; margin-top: 0; margin-bottom: 8px;"><strong>Este currículo foi otimizado com base na vaga enviada por você:</strong></p>
      <p style="font-size: 13px; color: #4a5568; font-style: italic; margin: 0; line-height: 1.5;">
        "${escapeHtml(input.jobDescription.length > 500 ? input.jobDescription.substring(0, 500) + '...' : input.jobDescription)}"
      </p>
    </div>
  ` : '';

  const docxButton = input.docxDownloadUrl ? `
    <a href="${input.docxDownloadUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #4a5568; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; line-height: 1.6; margin: 6px;">
      Baixar Versão DOCX
    </a>
  ` : '';

  const bodyContent = `
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá!</p>
    <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
      Seu pagamento foi confirmado com sucesso. Seus arquivos de alta performance estão prontos para download:
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${input.resumeDownloadUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; line-height: 1.6; margin: 6px; border-bottom: 3px solid #b07d00;">
        Baixar Currículo em PDF
      </a>
      ${docxButton}
    </div>

    <p style="font-size: 13px; color: #718096; margin-bottom: 24px; text-align: center;">
      (Os links acima expiram em 7 dias por motivos de segurança)
    </p>

    ${jobDescriptionBlock}
    ${atsReportBlock}

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 24px 0;">
    <div style="text-align: center; margin: 32px 0;">
      <a href="https://applin.com.br/canvas" style="display: inline-block; text-align: center; padding: 12px 24px; background-color: #f7fafc; color: #d99a00; border: 1px solid #e2e8f0; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px;">
        Candidatando para outra vaga? Gere uma nova versão otimizada &rarr;
      </a>
    </div>
    <p style="font-size: 14px; color: #718096; line-height: 1.6;">
      Se precisar de ajuda ou acionar sua garantia de 7 dias, basta responder a este e-mail.
    </p>
  `;

  return buildTransactionalLayout(
    preheader,
    bodyContent,
    'Você recebeu este e-mail porque efetuou uma compra na Applin.'
  );
}

export function buildMicroSaasDeliveryText(input: MicroSaasDeliveryInput): string {
  const textParts = [
    'Olá!\n\nSeu pagamento foi confirmado com sucesso. Seus arquivos de alta performance estão prontos para download.',
    `\nBaixar Currículo em PDF: ${input.resumeDownloadUrl}`,
  ];
  
  if (input.docxDownloadUrl) {
    textParts.push(`Baixar Versão DOCX: ${input.docxDownloadUrl}`);
  }
  
  if (input.atsReport) {
    textParts.push(`\nScore de Alinhamento ATS: ${input.atsReport.alignmentScore}%`);
  }

  textParts.push('\n\nEquipe Applin\nsuporte@applin.com.br | applin.com.br');
  return textParts.join('\n');
}

// ---------------------------------------------------------------------------
// Pedido Criado (Aguardando Pagamento)
// ---------------------------------------------------------------------------

export function buildOrderCreatedHtml(input: OrderCreatedEmailInput): string {
  const preheader = 'Seu pedido foi criado. Acesse sua página para liberar os arquivos.';
  const bodyContent = `
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Seu pedido foi criado</p>
    <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 24px;">
      Seu currículo otimizado está quase pronto. Após o pagamento, seus arquivos serão liberados automaticamente na página do pedido.
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${input.paymentUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; line-height: 1.6; margin-bottom: 12px; border-bottom: 3px solid #b07d00;">
        Ir para o pagamento &rarr;
      </a>
      <br/>
      <a href="${input.orderPageUrl}" style="display: inline-block; text-align: center; margin-top: 12px; color: #4a5568; text-decoration: underline; font-weight: 500; font-size: 15px;">
        Acessar página de download
      </a>
    </div>

    ${buildMercadoPagoBlock()}

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 28px 0;">
    <p style="font-size: 14px; color: #718096; line-height: 1.6;">
      Após pagar, volte à sua página de download — seus arquivos serão liberados automaticamente. Não é necessário enviar comprovante.
    </p>
    <p style="font-size: 13px; color: #a0aec0; margin-top: 16px;">
      Pedido: ${escapeHtml(input.orderId)}
    </p>
  `;

  return buildTransactionalLayout(
    preheader,
    bodyContent,
    'Você recebeu este e-mail porque gerou um pedido na Applin.'
  );
}

export function buildOrderCreatedText(input: OrderCreatedEmailInput): string {
  return [
    'Seu pedido foi criado.\n',
    'Seu currículo otimizado está quase pronto. Após o pagamento, seus arquivos serão liberados automaticamente na página do pedido.\n',
    `Ir para o pagamento: ${input.paymentUrl}`,
    `Acessar página de download: ${input.orderPageUrl}\n`,
    'Após pagar, volte à sua página de download — seus arquivos serão liberados automaticamente. Não é necessário enviar comprovante.\n',
    `Pedido: ${input.orderId}\n\n`,
    'Equipe Applin\nsuporte@applin.com.br | applin.com.br'
  ].join('\n');
}

// ---------------------------------------------------------------------------
// Captura de Lead (Template DOCX)
// ---------------------------------------------------------------------------

export function buildLeadCaptureHtml(input: LeadCaptureEmailInput): string {
  const preheader = 'Baixe seu modelo limpo e estruturado que os robôs de recrutamento adoram.';
  const bodyContent = `
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá!</p>
    <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 24px;">
      Aqui está o modelo de currículo limpo e estruturado para você baixar:
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${input.downloadUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #4a5568; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; line-height: 1.6;">
        Baixar Template (DOCX)
      </a>
    </div>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 28px 0;">
    
    <p style="font-size: 16px; font-weight: bold; color: #d99a00; margin-bottom: 16px;">
      &#11088; Dica de Ouro para as entrevistas:
    </p>
    <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 16px;">
      Não envie o mesmo currículo genérico para todas as empresas. O algoritmo do RH cruza o seu texto com os requisitos da vaga.
    </p>
    <p style="font-size: 16px; line-height: 1.6; color: #4a5568; margin-bottom: 24px;">
      Se você quiser uma vantagem injusta, a <strong>Applin</strong> usa a mesma tecnologia de IA dos recrutadores para reescrever o seu currículo e injetar as palavras-chave exatas da vaga que você quer, aumentando seu match instantaneamente.
    </p>

    <div style="margin: 24px 0; text-align: center;">
      <a href="${input.canvasUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; line-height: 1.6; border-bottom: 3px solid #b07d00;">
        Adaptar meu currículo para uma vaga agora &rarr;
      </a>
    </div>
  `;

  return buildTransactionalLayout(
    preheader,
    bodyContent,
    'Você recebeu este e-mail porque solicitou um template de currículo gratuito na Applin.'
  );
}

export function buildLeadCaptureText(input: LeadCaptureEmailInput): string {
  return [
    'Olá!\n\nAqui está o modelo limpo e estruturado que os robôs de recrutamento adoram:\n',
    `Baixar Template (DOCX): ${input.downloadUrl}\n`,
    'Dica de Ouro:',
    'Não envie o mesmo currículo genérico para todas as empresas. O algoritmo do RH cruza o seu texto com os requisitos da vaga.\n',
    'Se você quiser uma vantagem injusta, a Applin usa a mesma tecnologia de IA dos recrutadores para reescrever o seu currículo e injetar as palavras-chave exatas da vaga que você quer, aumentando seu match instantaneamente.\n',
    `Adaptar meu currículo para uma vaga agora: ${input.canvasUrl}\n\n`,
    'Equipe Applin\nsuporte@applin.com.br | applin.com.br'
  ].join('\n');
}
