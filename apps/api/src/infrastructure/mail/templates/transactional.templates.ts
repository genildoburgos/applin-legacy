import {
  buildMasterLayoutHtml,
  buildBrandedCta,
  buildPlainCta,
  buildPersonalSignature,
  buildPaymentProviderNote,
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
  lang?: string;
  offerId?: string;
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

export interface AppAuthChallengeEmailInput {
  code: string;
  expiresInMinutes: number;
}

export function buildAppAuthChallengeHtml(input: AppAuthChallengeEmailInput): string {
  return `<p>Seu código de acesso é <strong>${input.code}</strong>.</p><p>Ele expira em ${input.expiresInMinutes} minutos.</p>`;
}

export function buildAppAuthChallengeText(input: AppAuthChallengeEmailInput): string {
  return `Seu código de acesso é ${input.code}. Ele expira em ${input.expiresInMinutes} minutos.`;
}

export function buildKitDeliveryHtml(links: string[]): string {
  return `<p>Seu material está pronto.</p>${links
    .map((link) => `<p><a href="${link}">Baixar material</a></p>`)
    .join('')}`;
}

export function buildKitDeliveryText(links: string[]): string {
  return `Seu material está pronto:\n${links.join('\n')}`;
}

export interface LeadCaptureEmailInput {
  to: string;
  downloadUrl: string;
  canvasUrl: string;
  unsubscribeUrl?: string;
  lang?: string;
}

// ---------------------------------------------------------------------------
// Entrega de Micro SaaS (Confirmação de Pagamento & Arquivos)
// Modo: BRANDED_TRANSACTIONAL — usuário já pagou
// ---------------------------------------------------------------------------

export function buildMicroSaasDeliveryHtml(input: MicroSaasDeliveryInput): string {
  const lang = input.lang === 'en' ? 'en' : input.lang === 'es' ? 'es' : 'pt';
  const isPdfOnly = input.offerId === 'PDF_ONLY' || input.offerId === 'resume_pdf';
  const i18n = {
    pt: {
      reportTitle: 'Relatório de Compatibilidade ATS',
      scoreLabel: 'Score de Alinhamento',
      strengths: 'Pontos Fortes:',
      attention: 'Pontos de Atenção:',
      improvements: 'Melhorias Implementadas:',
      recommendations: 'Recomendações:',
      jobDesc: 'Vaga analisada:',
      btnDocx: 'Baixar DOCX',
      greeting: 'Olá!',
      intro: isPdfOnly
        ? 'Seu pagamento foi confirmado. Seu currículo em PDF está pronto para download. Observação: esta opção inclui apenas o PDF final (não inclui DOCX editável nem relatório completo).'
        : 'Seu pagamento foi confirmado. Seus arquivos estão prontos:',
      btnPdf: 'Baixar Currículo PDF',
      expireNote: 'Os links expiram em 7 dias por segurança.',
      helpNote: 'Se precisar de ajuda ou acionar sua garantia de 7 dias, basta responder a este e-mail.',
      preheader: isPdfOnly
        ? 'Pagamento confirmado — seu currículo em PDF está pronto para download.'
        : 'Pagamento confirmado — seus arquivos estão prontos para download.',
      footerExplanation: 'Você recebeu este e-mail porque efetuou uma compra na Applin.'
    },
    en: {
      reportTitle: 'ATS Compatibility Report',
      scoreLabel: 'Alignment Score',
      strengths: 'Strengths:',
      attention: 'Points of Attention:',
      improvements: 'Implemented Improvements:',
      recommendations: 'Recommendations:',
      jobDesc: 'Analyzed job:',
      btnDocx: 'Download DOCX',
      greeting: 'Hello!',
      intro: isPdfOnly
        ? 'Your payment was confirmed. Your PDF resume is ready for download. Note: this option only includes the final PDF (does not include editable DOCX or full report).'
        : 'Your payment was confirmed. Your files are ready:',
      btnPdf: 'Download Resume PDF',
      expireNote: 'Links expire in 7 days for security.',
      helpNote: 'If you need help or want to trigger your 7-day guarantee, just reply to this email.',
      preheader: isPdfOnly
        ? 'Payment confirmed — your PDF resume is ready for download.'
        : 'Payment confirmed — your files are ready for download.',
      footerExplanation: 'You received this email because you made a purchase at Applin.'
    },
    es: {
      reportTitle: 'Reporte de Compatibilidad ATS',
      scoreLabel: 'Puntuación de Alineación',
      strengths: 'Puntos Fuertes:',
      attention: 'Puntos de Atención:',
      improvements: 'Mejoras Implementadas:',
      recommendations: 'Recomendaciones:',
      jobDesc: 'Vacante analizada:',
      btnDocx: 'Descargar DOCX',
      greeting: '¡Hola!',
      intro: isPdfOnly
        ? 'Tu pago ha sido confirmado. Tu currículum en PDF está listo para descargar. Nota: esta opción solo incluye el PDF final (no incluye DOCX editable ni reporte completo).'
        : 'Tu pago ha sido confirmado. Tus archivos están listos:',
      btnPdf: 'Descargar Currículum PDF',
      expireNote: 'Los enlaces expiran en 7 días por seguridad.',
      helpNote: 'Si necesitas ayuda o quieres activar tu garantía de 7 días, solo responde a este correo.',
      preheader: isPdfOnly
        ? 'Pago confirmado — tu currículum en PDF está listo para descargar.'
        : 'Pago confirmado — tus archivos están listos para descargar.',
      footerExplanation: 'Recibiste este correo porque realizaste una compra en Applin.'
    }
  };
  const t = i18n[lang];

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
          ${t.reportTitle}
        </p>
        <p style="margin: 0 0 16px 0;">
          <span style="font-size: 28px; font-weight: bold; color: ${scoreColor};">${input.atsReport.alignmentScore}%</span>
          <span style="font-size: 14px; color: #4a5568; margin-left: 8px;">${t.scoreLabel}</span>
        </p>
        ${input.atsReport.strengths?.length ? `
        <div style="margin-bottom: 14px;">
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #2f855a;">${t.strengths}</p>
          <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #4a5568;">${renderList(input.atsReport.strengths)}</ul>
        </div>` : ''}
        ${input.atsReport.attentionPoints?.length ? `
        <div style="margin-bottom: 14px;">
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #c05621;">${t.attention}</p>
          <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #4a5568;">${renderList(input.atsReport.attentionPoints)}</ul>
        </div>` : ''}
        ${input.atsReport.improvements?.length ? `
        <div style="margin-bottom: 14px;">
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #2b6cb0;">${t.improvements}</p>
          <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #4a5568;">${renderImprovements(input.atsReport.improvements)}</ul>
        </div>` : ''}
        ${input.atsReport.recommendations?.length ? `
        <div>
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #4a5568;">${t.recommendations}</p>
          <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #4a5568;">${renderList(input.atsReport.recommendations)}</ul>
        </div>` : ''}
      </div>
    `;
  }

  const jobDescriptionBlock = input.jobDescription ? `
    <div style="background-color: #f7fafc; border-radius: 6px; padding: 14px 16px; margin: 20px 0;">
      <p style="font-size: 13px; margin: 0 0 6px 0; font-weight: 600;">${t.jobDesc}</p>
      <p style="font-size: 13px; color: #4a5568; font-style: italic; margin: 0; line-height: 1.5;">
        "${escapeHtml(input.jobDescription.length > 500 ? input.jobDescription.substring(0, 500) + '...' : input.jobDescription)}"
      </p>
    </div>
  ` : '';

  const docxCta = input.docxDownloadUrl
    ? buildBrandedCta(input.docxDownloadUrl, t.btnDocx, 'secondary')
    : '';

  const bodyContent = `
    <p style="margin-bottom: 16px;">${t.greeting}</p>
    <p style="color: #4a5568; margin-bottom: 20px;">
      ${t.intro}
    </p>
    <div style="margin: 24px 0; text-align: center;">
      ${buildBrandedCta(input.resumeDownloadUrl, t.btnPdf)}
      ${docxCta}
    </div>
    <p style="font-size: 13px; color: #718096; text-align: center; margin-bottom: 24px;">
      ${t.expireNote}
    </p>
    ${jobDescriptionBlock}
    ${atsReportBlock}
    <p style="font-size: 14px; color: #718096; margin-top: 20px;">
      ${t.helpNote}
    </p>
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'BRANDED_TRANSACTIONAL',
    preheader: t.preheader,
    bodyContent,
    footerExplanation: t.footerExplanation,
    lang,
  });
}

export function buildMicroSaasDeliveryText(input: MicroSaasDeliveryInput): string {
  const lang = input.lang === 'en' ? 'en' : input.lang === 'es' ? 'es' : 'pt';
  const isPdfOnly = input.offerId === 'PDF_ONLY' || input.offerId === 'resume_pdf';
  const i18n = {
    pt: {
      greeting: isPdfOnly
        ? 'Olá!\n\nSeu pagamento foi confirmado. Seu currículo em PDF está pronto para download.\nObservação: esta opção inclui apenas o PDF final (não inclui DOCX editável nem relatório completo).'
        : 'Olá!\n\nSeu pagamento foi confirmado. Seus arquivos estão prontos para download.',
      btnPdf: '\nBaixar Currículo em PDF:',
      btnDocx: 'Baixar Versão DOCX:',
      scoreLabel: '\nScore de Alinhamento ATS:',
      strengths: '\nPontos Fortes:',
      attention: '\nPontos de Atenção:',
      improvements: '\nMelhorias Implementadas:',
      recommendations: '\nRecomendações:',
      footer: '\n\nEquipe Applin\nsuporte@applin.com.br | applin.com.br'
    },
    en: {
      greeting: isPdfOnly
        ? 'Hello!\n\nYour payment was confirmed. Your PDF resume is ready for download.\nNote: this option only includes the final PDF (does not include editable DOCX or full report).'
        : 'Hello!\n\nYour payment was confirmed. Your files are ready for download.',
      btnPdf: '\nDownload Resume PDF:',
      btnDocx: 'Download DOCX Version:',
      scoreLabel: '\nATS Alignment Score:',
      strengths: '\nStrengths:',
      attention: '\nPoints of Attention:',
      improvements: '\nImplemented Improvements:',
      recommendations: '\nRecommendations:',
      footer: '\n\nApplin Team\nsuporte@applin.com.br | applin.com.br'
    },
    es: {
      greeting: isPdfOnly
        ? '¡Hola!\n\nTu pago ha sido confirmado. Tu currículum en PDF está listo para descargar.\nNota: esta opción solo incluye el PDF final (no incluye DOCX editable ni reporte completo).'
        : '¡Hola!\n\nTu pago ha sido confirmado. Tus archivos están listos para descargar.',
      btnPdf: '\nDescargar Currículum en PDF:',
      btnDocx: 'Descargar Versión DOCX:',
      scoreLabel: '\nPuntuación de Alineación ATS:',
      strengths: '\nPuntos Fuertes:',
      attention: '\nPuntos de Atención:',
      improvements: '\nMejoras Implementadas:',
      recommendations: '\nRecomendaciones:',
      footer: '\n\nEquipo Applin\nsuporte@applin.com.br | applin.com.br'
    }
  };
  const t = i18n[lang];

  const textParts = [
    t.greeting,
    `${t.btnPdf} ${input.resumeDownloadUrl}`,
  ];
  if (input.docxDownloadUrl) {
    textParts.push(`${t.btnDocx} ${input.docxDownloadUrl}`);
  }
  if (input.atsReport) {
    textParts.push(`${t.scoreLabel} ${input.atsReport.alignmentScore}%`);
    if (input.atsReport.strengths?.length) {
      textParts.push(t.strengths);
      input.atsReport.strengths.forEach(s => textParts.push(`- ${s}`));
    }
    if (input.atsReport.attentionPoints?.length) {
      textParts.push(t.attention);
      input.atsReport.attentionPoints.forEach(ap => textParts.push(`- ${ap}`));
    }
    if (input.atsReport.improvements?.length) {
      textParts.push(t.improvements);
      input.atsReport.improvements.forEach(imp => textParts.push(`- ${imp.title}: ${imp.description}`));
    }
    if (input.atsReport.recommendations?.length) {
      textParts.push(t.recommendations);
      input.atsReport.recommendations.forEach(r => textParts.push(`- ${r}`));
    }
  }
  textParts.push(t.footer);
  return textParts.join('\n');
}

// ---------------------------------------------------------------------------
// Pedido Criado (Aguardando Pagamento)
// Modo: BRANDED_TRANSACTIONAL — ação explícita do usuário
// ---------------------------------------------------------------------------

export function buildOrderCreatedHtml(input: OrderCreatedEmailInput): string {
  const lang = input.lang === 'en' ? 'en' : input.lang === 'es' ? 'es' : 'pt';
  const i18n = {
    pt: {
      title: 'Seu pedido foi criado',
      desc: 'Seu currículo otimizado está quase pronto. Após o pagamento, seus arquivos serão liberados automaticamente.',
      cta: 'Ir para o pagamento',
      accessLink: 'Acessar página de download',
      footerDesc: 'Após pagar, volte à sua página de download — seus arquivos serão liberados automaticamente.',
      order: 'Pedido:',
      preheader: 'Seu pedido foi criado. Acesse sua página para liberar os arquivos.',
      footerExplanation: 'Você recebeu este e-mail porque gerou um pedido na Applin.'
    },
    en: {
      title: 'Your order was created',
      desc: 'Your optimized resume is almost ready. After payment, your files will be released automatically.',
      cta: 'Go to payment',
      accessLink: 'Access download page',
      footerDesc: 'After paying, return to your download page — your files will be released automatically.',
      order: 'Order:',
      preheader: 'Your order was created. Access your page to release the files.',
      footerExplanation: 'You received this email because you generated an order at Applin.'
    },
    es: {
      title: 'Tu pedido ha sido creado',
      desc: 'Tu currículum optimizado está casi listo. Después del pago, tus archivos se liberarán automáticamente.',
      cta: 'Ir al pago',
      accessLink: 'Acceder a la página de descarga',
      footerDesc: 'Después de pagar, vuelve a tu página de descarga — tus archivos se liberarán automáticamente.',
      order: 'Pedido:',
      preheader: 'Tu pedido ha sido creado. Accede a tu página para liberar los archivos.',
      footerExplanation: 'Recibiste este correo porque generaste un pedido en Applin.'
    }
  };
  const t = i18n[lang];

  const bodyContent = `
    <p style="font-weight: 600; margin-bottom: 16px;">${t.title}</p>
    <p style="color: #4a5568; margin-bottom: 24px;">
      ${t.desc}
    </p>
    <div style="margin: 24px 0; text-align: center;">
      ${buildBrandedCta(input.orderPageUrl, t.cta)}
    </div>
    <p style="text-align: center; margin-bottom: 20px;">
      <a href="${input.orderPageUrl}" style="color: #4a5568; text-decoration: underline; font-size: 14px;">${t.accessLink}</a>
    </p>
    ${buildPaymentProviderNote(input.paymentUrl ?? input.orderPageUrl, lang)}
    <p style="font-size: 14px; color: #718096; margin-top: 20px;">
      ${t.footerDesc}
    </p>
    <p style="font-size: 13px; color: #a0aec0; margin-top: 12px;">
      ${t.order} ${escapeHtml(input.orderId)}
    </p>
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'BRANDED_TRANSACTIONAL',
    preheader: t.preheader,
    bodyContent,
    footerExplanation: t.footerExplanation,
    lang,
  });
}

export function buildOrderCreatedText(input: OrderCreatedEmailInput): string {
  const lang = input.lang === 'en' ? 'en' : input.lang === 'es' ? 'es' : 'pt';
  const i18n = {
    pt: {
      title: 'Seu pedido foi criado.',
      desc: 'Seu currículo otimizado está quase pronto. Após o pagamento, seus arquivos serão liberados automaticamente.',
      cta: 'Ir para o pagamento',
      accessLink: 'Acessar página de download',
      footerDesc: 'Após pagar, volte à sua página de download — seus arquivos serão liberados automaticamente.',
      order: 'Pedido:'
    },
    en: {
      title: 'Your order was created.',
      desc: 'Your optimized resume is almost ready. After payment, your files will be released automatically.',
      cta: 'Go to payment',
      accessLink: 'Access download page',
      footerDesc: 'After paying, return to your download page — your files will be released automatically.',
      order: 'Order:'
    },
    es: {
      title: 'Tu pedido ha sido creado.',
      desc: 'Tu currículum optimizado está casi listo. Después del pago, tus archivos se liberarán automáticamente.',
      cta: 'Ir al pago',
      accessLink: 'Acceder a la página de descarga',
      footerDesc: 'Después de pagar, vuelve a tu página de descarga — tus archivos se liberarán automáticamente.',
      order: 'Pedido:'
    }
  };
  const t = i18n[lang];
  const providerText = (lang === 'en' ? 'Payment processed securely by Mercado Pago.' : lang === 'es' ? 'Pago procesado de forma segura por Mercado Pago.' : 'Pagamento processado de forma segura pelo Mercado Pago.');

  return [
    t.title + '\n',
    t.desc + '\n',
    `${t.cta}: ${input.orderPageUrl}`,
    `${t.accessLink}: ${input.orderPageUrl}\n`,
    providerText + '\n',
    t.footerDesc + '\n',
    `${t.order} ${input.orderId}\n\n`,
    'Equipe Applin\nsuporte@applin.com.br | applin.com.br',
  ].join('\n');
}

// ---------------------------------------------------------------------------
// Pagamento Confirmado (antes da geração dos arquivos)
// Modo: BRANDED_TRANSACTIONAL — confirmação transacional
// ---------------------------------------------------------------------------

export function buildPaymentConfirmationHtml(input: PaymentConfirmationEmailInput): string {
  const lang = input.lang === 'en' ? 'en' : input.lang === 'es' ? 'es' : 'pt';
  const amount = typeof input.amount === 'number'
    ? new Intl.NumberFormat(lang === 'pt' ? 'pt-BR' : lang, {
        style: 'currency',
        currency: input.currency ?? 'BRL',
      }).format(input.amount)
    : undefined;
  const i18n = {
    pt: {
      title: 'Pagamento confirmado',
      desc: 'Recebemos seu pagamento com segurança. Já iniciamos a geração dos seus dados e arquivos.',
      status: 'Você não precisa fazer mais nada: acompanhe o processamento pela página do pedido.',
      cta: 'Acompanhar pedido',
      order: 'Pedido:',
      value: 'Valor:',
      preheader: 'Pagamento confirmado — sua geração já foi iniciada.',
      footerExplanation: 'Você recebeu este e-mail porque um pagamento do seu pedido foi confirmado na Applin.',
    },
    en: {
      title: 'Payment confirmed',
      desc: 'We securely received your payment. Generation of your data and files has started.',
      status: 'You do not need to do anything else: follow the progress on your order page.',
      cta: 'Track order',
      order: 'Order:',
      value: 'Amount:',
      preheader: 'Payment confirmed — generation has started.',
      footerExplanation: 'You received this email because a payment for your Applin order was confirmed.',
    },
    es: {
      title: 'Pago confirmado',
      desc: 'Recibimos tu pago de forma segura. Ya iniciamos la generación de tus datos y archivos.',
      status: 'No necesitas hacer nada más: sigue el procesamiento en la página del pedido.',
      cta: 'Seguir pedido',
      order: 'Pedido:',
      value: 'Importe:',
      preheader: 'Pago confirmado — la generación ya comenzó.',
      footerExplanation: 'Recibiste este correo porque se confirmó un pago de tu pedido en Applin.',
    },
  };
  const t = i18n[lang];
  const bodyContent = `
    <p style="font-weight: 600; margin-bottom: 16px;">${t.title}</p>
    <p style="color: #4a5568; margin-bottom: 16px;">${t.desc}</p>
    <p style="color: #4a5568; margin-bottom: 24px;">${t.status}</p>
    <div style="margin: 24px 0; text-align: center;">
      ${buildBrandedCta(input.orderPageUrl, t.cta)}
    </div>
    <p style="font-size: 13px; color: #718096; margin-top: 20px;">
      ${t.order} ${escapeHtml(input.orderId)}${amount ? `<br>${t.value} ${escapeHtml(amount)}` : ''}
    </p>
    ${buildPaymentProviderNote(input.orderPageUrl, lang)}
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'BRANDED_TRANSACTIONAL',
    preheader: t.preheader,
    bodyContent,
    footerExplanation: t.footerExplanation,
    lang,
  });
}

export function buildPaymentConfirmationText(input: PaymentConfirmationEmailInput): string {
  const lang = input.lang === 'en' ? 'en' : input.lang === 'es' ? 'es' : 'pt';
  const messages = {
    pt: ['Pagamento confirmado.', 'Recebemos seu pagamento com segurança e já iniciamos a geração dos seus dados e arquivos.', 'Acompanhe seu pedido:', 'Pedido:'],
    en: ['Payment confirmed.', 'We securely received your payment and started generating your data and files.', 'Track your order:', 'Order:'],
    es: ['Pago confirmado.', 'Recibimos tu pago de forma segura y comenzamos a generar tus datos y archivos.', 'Sigue tu pedido:', 'Pedido:'],
  };
  const [title, description, cta, orderLabel] = messages[lang];
  return `${title}\n\n${description}\n\n${cta} ${input.orderPageUrl}\n\n${orderLabel} ${input.orderId}\n\nEquipe Applin\nsuporte@applin.com.br | applin.com.br`;
}

// ---------------------------------------------------------------------------
// Captura de Lead (Template DOCX)
// Modo: PERSONAL_PLAIN — é marketing/lead gen, precisa ir para Principal
// ---------------------------------------------------------------------------

export function buildLeadCaptureHtml(input: LeadCaptureEmailInput): string {
  const lang = input.lang === 'en' ? 'en' : input.lang === 'es' ? 'es' : 'pt';
  const i18n = {
    pt: {
      greeting: 'Olá!',
      intro: 'Aqui está o modelo de currículo limpo e estruturado:',
      btnDocx: 'Baixar Template (DOCX)',
      warning: 'O modelo já vem preenchido com dados fictícios de um candidato-exemplo (nome, cargo, experiências). Substitua pelas suas informações — mas atenção: só trocar os dados não garante nada. O texto também precisa conter as palavras-chave da vaga específica que você está mirando, senão o filtro automático pode descartar o currículo mesmo com a formatação correta.',
      atsDetail: 'Um detalhe que vale saber: empresas como Itaú, Magazine Luiza e Ambev usam sistemas ATS pra triagem automática, que comparam o texto do currículo com a descrição da vaga antes de qualquer recrutador ver.',
      pitch: 'O template que você baixou resolve a formatação. Mas o conteúdo precisa mudar para cada vaga. A Applin faz isso automaticamente: insere as palavras-chave certas no texto do seu currículo em menos de 2 minutos.',
      btnCanvas: 'Adaptar meu currículo para uma vaga →',
      preheader: 'Aqui está o modelo de currículo que você solicitou.',
      footerExplanation: 'Você recebeu este e-mail porque solicitou um template de currículo na Applin.'
    },
    en: {
      greeting: 'Hello!',
      intro: 'Here is the clean and structured resume template:',
      btnDocx: 'Download Template (DOCX)',
      warning: 'The template comes pre-filled with fictitious data from an example candidate. Replace it with your information — but note: just changing the data guarantees nothing. The text also needs to contain the keywords of the specific job you are targeting, otherwise the automatic filter may discard your resume even with correct formatting.',
      atsDetail: 'A detail worth knowing: big companies use ATS systems for automatic screening, which compare the resume text with the job description before any recruiter sees it.',
      pitch: 'The template you downloaded solves formatting. But the content needs to change for each job. Applin does this automatically: it inserts the right keywords into your resume text in less than 2 minutes.',
      btnCanvas: 'Adapt my resume for a job →',
      preheader: 'Here is the resume template you requested.',
      footerExplanation: 'You received this email because you requested a resume template at Applin.'
    },
    es: {
      greeting: '¡Hola!',
      intro: 'Aquí está la plantilla de currículum limpia y estructurada:',
      btnDocx: 'Descargar Plantilla (DOCX)',
      warning: 'La plantilla viene precargada con datos ficticios de un candidato de ejemplo. Reemplázalos con tu información — pero atención: solo cambiar los datos no garantiza nada. El texto también debe contener las palabras clave del trabajo específico al que apuntas, de lo contrario el filtro automático puede descartar tu currículum incluso con el formato correcto.',
      atsDetail: 'Un detalle que vale la pena saber: grandes empresas usan sistemas ATS para el cribado automático, que comparan el texto del currículum con la descripción del trabajo antes de que cualquier reclutador lo vea.',
      pitch: 'La plantilla que descargaste resuelve el formato. Pero el contenido debe cambiar para cada trabajo. Applin hace esto automáticamente: inserta las palabras clave correctas en el texto de tu currículum en menos de 2 minutos.',
      btnCanvas: 'Adaptar mi currículum para un trabajo →',
      preheader: 'Aquí está la plantilla de currículum que solicitaste.',
      footerExplanation: 'Recibiste este correo porque solicitaste una plantilla de currículum en Applin.'
    }
  };
  const t = i18n[lang];

  const bodyContent = `
    <p>${t.greeting}</p>
    <p>${t.intro}</p>
    ${buildPlainCta(input.downloadUrl, t.btnDocx)}
    <p style="margin-top: 20px; font-size: 14px; color: #4a5568;">
      ${t.warning}
    </p>
    <p style="margin-top: 24px;">${t.atsDetail}</p>
    <p>${t.pitch}</p>
    ${buildPlainCta(input.canvasUrl, t.btnCanvas)}
    ${buildPersonalSignature()}
  `;

  return buildMasterLayoutHtml({
    layoutMode: 'PERSONAL_PLAIN',
    preheader: t.preheader,
    bodyContent,
    footerExplanation: t.footerExplanation,
    unsubscribeUrl: input.unsubscribeUrl,
    lang,
  });
}

export function buildLeadCaptureText(input: LeadCaptureEmailInput): string {
  const lang = input.lang === 'en' ? 'en' : input.lang === 'es' ? 'es' : 'pt';
  const i18n = {
    pt: {
      intro: 'Olá!\n\nAqui está o modelo de currículo limpo e estruturado:\n',
      btnDocx: 'Baixar Template (DOCX):',
      warning: 'O modelo já vem com dados fictícios de um candidato-exemplo. Substitua pelas suas informações — mas atenção: só trocar os dados não é suficiente. O texto precisa ter as palavras-chave da vaga que você está mirando.\n',
      atsDetail: 'Um detalhe que vale saber: empresas como Itaú, Magazine Luiza e Ambev usam sistemas ATS pra triagem automática, que comparam o texto do currículo com a descrição da vaga antes de qualquer recrutador ver.\n',
      pitch: 'O template resolve a formatação. Mas o conteúdo precisa mudar para cada vaga. A Applin faz isso automaticamente em menos de 2 minutos.\n',
      btnCanvas: 'Adaptar meu currículo:',
      footer: '— Equipe Applin\nsuporte@applin.com.br | applin.com.br',
      unsubReason: 'Você recebeu este e-mail porque solicitou um template de currículo na Applin.',
      unsubLink: 'Para cancelar inscrição:',
      privacy: 'Privacidade: https://applin.com.br/privacidade'
    },
    en: {
      intro: 'Hello!\n\nHere is the clean and structured resume template:\n',
      btnDocx: 'Download Template (DOCX):',
      warning: 'The template comes with fictitious data from an example candidate. Replace it with your information — but note: just changing the data is not enough. The text needs to have the keywords of the job you are targeting.\n',
      atsDetail: 'A detail worth knowing: big companies use ATS systems for automatic screening, which compare the resume text with the job description before any recruiter sees it.\n',
      pitch: 'The template solves formatting. But the content needs to change for each job. Applin does this automatically in less than 2 minutes.\n',
      btnCanvas: 'Adapt my resume:',
      footer: '— Applin Team\nsuporte@applin.com.br | applin.com.br',
      unsubReason: 'You received this email because you requested a resume template at Applin.',
      unsubLink: 'To unsubscribe:',
      privacy: 'Privacy: https://applin.com.br/privacidade'
    },
    es: {
      intro: '¡Hola!\n\nAquí está la plantilla de currículum limpia y estructurada:\n',
      btnDocx: 'Descargar Plantilla (DOCX):',
      warning: 'La plantilla viene con datos ficticios de un candidato de ejemplo. Reemplázalos con tu información — pero atención: solo cambiar los datos no es suficiente. El texto debe tener las palabras clave de la vacante a la que apuntas.\n',
      atsDetail: 'Un detalle que vale la pena saber: grandes empresas usan sistemas ATS para el cribado automático, que comparan el texto del currículum con la descripción de la vacante antes de que cualquier reclutador lo vea.\n',
      pitch: 'La plantilla resuelve el formato. Pero el contenido debe cambiar para cada vacante. Applin hace esto automáticamente en menos de 2 minutos.\n',
      btnCanvas: 'Adaptar mi currículum:',
      footer: '— Equipo Applin\nsuporte@applin.com.br | applin.com.br',
      unsubReason: 'Recibiste este correo porque solicitaste una plantilla de currículum en Applin.',
      unsubLink: 'Para cancelar suscripción:',
      privacy: 'Privacidad: https://applin.com.br/privacidade'
    }
  };
  const t = i18n[lang];

  const lines = [
    t.intro,
    `${t.btnDocx} ${input.downloadUrl}\n`,
    t.warning,
    t.atsDetail,
    t.pitch,
    `${t.btnCanvas} ${input.canvasUrl}\n\n`,
    t.footer,
  ];

  if (input.unsubscribeUrl) {
    lines.push(
      `\n--------------------------------------------------\n` +
      `${t.unsubReason}\n` +
      `${t.unsubLink} ${input.unsubscribeUrl}\n` +
      `${t.privacy}\n` +
      `© ${new Date().getFullYear()} Applin`
    );
  }

  return lines.join('\n');
}
