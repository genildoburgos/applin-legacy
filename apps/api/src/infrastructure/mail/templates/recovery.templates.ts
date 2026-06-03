import { EmailCampaignType } from '../../../core/email-campaigns/entities/email-campaign-record.entity';

export interface PaywallRecoveryTemplateInput {
  candidateName?: string;
  checkoutUrl: string;   // constructed as: ${FRONTEND_URL}/canvas?resumeId=${resumeId}&token=...
  generatedAt: Date;     // for the LGPD footer
  type?: EmailCampaignType;
  campaignId?: string;
  frontendUrl?: string;
}

export function buildPaywallRecoverySubject(type: EmailCampaignType = 'paywall_recovery_1'): string {
  if (type === 'paywall_recovery_2') {
    return 'Como o Lucas conseguiu uma entrevista em 4 dias 🚀';
  }
  if (type === 'paywall_recovery_3') {
    return 'Seu currículo ainda está disponível — acesse agora';
  }
  if (type === 'paid_customer_usage_check') {
    return 'Você já usou seu currículo em alguma vaga?';
  }
  if (type === 'paid_customer_feedback') {
    return 'O currículo ficou melhor que o seu original?';
  }
  if (type === 'paid_customer_testimonial_request') {
    return 'Posso usar seu feedback sobre o Applin?';
  }
  if (type === 'paid_customer_repurchase_soft') {
    return 'Está aplicando para outras vagas?';
  }
  if (type === 'paid_customer_reactivation') {
    return 'Ainda procurando oportunidades?';
  }
  return 'Seu currículo adaptado está pronto — falta um passo';
}

export function buildPaywallRecoveryHtml(input: PaywallRecoveryTemplateInput): string {
  const type = input.type || 'paywall_recovery_1';
  const nameSalutation = input.candidateName ? `Olá, ${input.candidateName}!` : 'Olá!';
  const formattedDate = input.generatedAt.toLocaleDateString('pt-BR');
  const baseFrontUrl = input.frontendUrl || 'https://applin.com.br';
  const campaignId = input.campaignId || '';

  let bodyContent = '';
  let ctaButtonText = 'Ver meu currículo adaptado &rarr;';
  let mainCtaUrl = input.checkoutUrl;

  if (type === 'paid_customer_usage_check') {
    mainCtaUrl = input.checkoutUrl;
    ctaButtonText = 'Ver meu currículo';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Seu currículo otimizado com IA está liberado e pronto para uso! Gostaríamos de saber se você já usou ele em alguma candidatura de vaga real.
      </p>
      
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px; font-weight: 600;">
        Você já se candidatou usando este currículo?
      </p>

      <div style="margin: 20px 0; text-align: center; display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=yes" style="display: inline-block; padding: 10px 20px; background-color: #2f855a; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">
          👍 Sim, já usei
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=no" style="display: inline-block; padding: 10px 20px; background-color: #4a5568; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">
          👎 Ainda não usei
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
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Queremos entender o impacto do seu novo currículo. O documento gerado pela Applin ficou melhor que o seu currículo original?
      </p>

      <div style="margin: 20px 0; text-align: left; display: flex; flex-direction: column; gap: 8px;">
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=much_better" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
          🟢 Muito melhor
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=somewhat_better" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
          🟡 Um pouco melhor
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=equal" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
          ⚪ Igual
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=worse" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
          🔴 Pior
        </a>
      </div>
    `;
  } else if (type === 'paid_customer_testimonial_request') {
    mainCtaUrl = `${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial`;
    ctaButtonText = 'Enviar depoimento';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Muito obrigado por usar a Applin! Vimos que você teve uma boa experiência com o currículo otimizado.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Gostaríamos de pedir a sua autorização para usar um comentário curto seu como depoimento em nosso site.
      </p>
      <p style="font-size: 14px; color: #718096; margin-bottom: 24px;">
        Exibir seu nome, foto e link do LinkedIn é totalmente opcional e você pode escolher não divulgar essas informações.
      </p>
    `;
  } else if (type === 'paid_customer_repurchase_soft') {
    mainCtaUrl = `${baseFrontUrl}/canvas`;
    ctaButtonText = 'Adaptar currículo para outra vaga';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Se você está se candidatando para mais de uma oportunidade, lembre-se: <strong>cada vaga exige palavras-chave e competências diferentes</strong>.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        O seu currículo anterior foi otimizado sob medida para uma vaga específica. Caso encontre outra oportunidade interessante, recomendamos gerar uma nova versão adaptada para ela, aumentando consideravelmente suas chances com o recrutador.
      </p>
      <p style="font-size: 14px; color: #718096; margin-bottom: 24px;">
        (Dica: Mantenha seus currículos sempre adaptados de acordo com a vaga do momento).
      </p>
    `;
  } else if (type === 'paid_customer_reactivation') {
    mainCtaUrl = `${baseFrontUrl}/canvas`;
    ctaButtonText = 'Gerar novo currículo';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        A sua busca por novas oportunidades profissionais continua ativa?
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Lembre-se de que a melhor estratégia na busca ativa é a adaptação contínua. Você pode enviar a descrição de uma nova vaga e deixar que nossa inteligência artificial faça os ajustes técnicos.
      </p>
      <p style="font-size: 13px; color: #718096; margin-bottom: 24px;">
        Nós protegemos sua privacidade e não usamos falsas promessas de aprovação.
      </p>
    `;
  } else if (type === 'paywall_recovery_2') {
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Queremos te contar a história do Lucas, um de nossos usuários. Ele estava enviando dezenas de currículos e não recebia retorno de nenhuma empresa.
      </p>
      
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        O erro não era a experiência dele, mas sim o fato de que o currículo dele não estava adaptado às palavras-chave que os robôs de recrutamento (ATS) buscam.
      </p>

      <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px;">
        Depois de otimizar seu currículo na <strong>Applin</strong> para uma vaga específica, <strong>ele conseguiu sua primeira entrevista em apenas 4 dias</strong>. A IA ajustou as competências de forma ética e precisa. O seu currículo otimizado também já está pronto. Que tal dar esse passo hoje?
      </p>
    `;
  } else if (type === 'paywall_recovery_3') {
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Muitas pessoas nos perguntam: <em>"A Applin realmente funciona?"</em> Sim! Nossa inteligência artificial analisa a vaga desejada e reestrutura seu currículo para passar pelos filtros automáticos de RH com máxima pontuação.
      </p>
      
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Além disso, você conta com suporte prioritário e garantia incondicional de reembolso por 7 dias.
      </p>

      <p style="font-size: 15px; color: #c53030; font-weight: bold; margin-bottom: 24px;">
        ⚠️ IMPORTANTE: Este é o último lembrete do seu currículo otimizado. Se você quiser continuar, acesse seu link seguro abaixo.
      </p>
    `;
  } else {
    // paywall_recovery_1 (default)
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Seu currículo foi adaptado com base na vaga que você enviou e está esperando por você.
      </p>
      
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px;">
        Analisamos a descrição da vaga e ajustamos o seu perfil para destacar as experiências mais relevantes para essa oportunidade. O resultado está pronto — você só precisa liberar o download.
      </p>
    `;
  }

  const isPaidStep = type.startsWith('paid_customer');
  const footerText = type === 'paywall_recovery_3'
    ? `Você gerou este currículo na Applin em ${formattedDate}. Este é o último lembrete que enviaremos sobre esta otimização.`
    : isPaidStep
      ? `Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em ${formattedDate}.`
      : `Você iniciou o processo de otimização de currículo na Applin em ${formattedDate}. Este é o funil de lembretes da Applin.`;

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
      <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
        <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
      </div>
      
      ${bodyContent}

      <div style="margin: 32px 0; text-align: center;">
        <a href="${mainCtaUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
          ${ctaButtonText}
        </a>
      </div>

      <p style="font-size: 14px; color: #718096; margin-top: 32px;">
        &mdash; Equipe Applin
      </p>

      <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
      
      <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
        <p style="margin: 0 0 8px 0;">
          ${footerText}
        </p>
        <p style="margin: 0;">
          Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
        </p>
      </div>
    </div>
  `;
}

export function buildPaywallRecoveryText(input: PaywallRecoveryTemplateInput): string {
  const type = input.type || 'paywall_recovery_1';
  const nameSalutation = input.candidateName ? `Olá, ${input.candidateName}!` : 'Olá!';
  const formattedDate = input.generatedAt.toLocaleDateString('pt-BR');
  const baseFrontUrl = input.frontendUrl || 'https://applin.com.br';
  const campaignId = input.campaignId || '';

  let bodyContent = '';
  let ctaLink = input.checkoutUrl;

  if (type === 'paid_customer_usage_check') {
    ctaLink = input.checkoutUrl;
    bodyContent = 
      `Seu currículo otimizado com IA está liberado e pronto para uso! Gostaríamos de saber se você já usou ele em alguma candidatura de vaga real.\n\n` +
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
      `Muito obrigado por usar a Applin! Vimos que você teve uma boa experiência com o currículo otimizado. Gostaríamos de pedir sua autorização para usar um comentário curto como depoimento em nosso site. Exibir nome, foto e LinkedIn é opcional.\n\n`;
  } else if (type === 'paid_customer_repurchase_soft') {
    ctaLink = `${baseFrontUrl}/canvas`;
    bodyContent = 
      `Se você está se candidatando para mais de uma oportunidade, lembre-se: cada vaga exige palavras-chave e competências diferentes. O seu currículo anterior foi otimizado sob medida para uma vaga específica. Recomendamos gerar uma nova versão adaptada para cada oportunidade.\n\n`;
  } else if (type === 'paid_customer_reactivation') {
    ctaLink = `${baseFrontUrl}/canvas`;
    bodyContent = 
      `A sua busca por novas oportunidades profissionais continua ativa? Lembre-se de que a melhor estratégia na busca ativa é a adaptação contínua. Você pode enviar a descrição de uma nova vaga e deixar que nossa inteligência artificial faça os ajustes técnicos.\n\n`;
  } else if (type === 'paywall_recovery_2') {
    bodyContent = 
      `Queremos te contar a história do Lucas, um de nossos usuários. Ele estava enviando dezenas de currículos e não recebia retorno de nenhuma empresa.\n\n` +
      `O erro não era a experiência dele, mas sim o fato de que o currículo dele não estava adaptado às palavras-chave que os robôs de recrutamento (ATS) buscam.\n\n` +
      `Depois de otimizar seu currículo na Applin para uma vaga específica, ele conseguiu sua primeira entrevista em apenas 4 dias. A IA ajustou as competências de forma ética e precisa. O seu currículo otimizado também já está pronto. Que tal dar esse passo hoje?\n\n`;
  } else if (type === 'paywall_recovery_3') {
    bodyContent = 
      `Muitas pessoas nos perguntam: "A Applin realmente funciona?" Sim! Nossa inteligência artificial analisa a vaga desejada e reestrutura seu currículo para passar pelos filtros automáticos de RH com máxima pontuação.\n\n` +
      `Além disso, você conta com suporte prioritário e garantia incondicional de reembolso por 7 dias.\n\n` +
      `⚠️ IMPORTANTE: Este é o último lembrete do seu currículo otimizado. Se você quiser continuar, acesse seu link seguro abaixo.\n\n`;
  } else {
    // paywall_recovery_1 (default)
    bodyContent = 
      `Seu currículo foi adaptado com base na vaga que você enviou e está esperando por você.\n\n` +
      `Analisamos a descrição da vaga e ajustamos o seu perfil para destacar as experiências mais relevantes para essa oportunidade. O resultado está pronto — você só precisa liberar o download.\n\n`;
  }

  const isPaidStep = type.startsWith('paid_customer');
  const footerText = type === 'paywall_recovery_3'
    ? `Você gerou este currículo na Applin em ${formattedDate}. Este é o último lembrete que enviaremos sobre esta otimização.`
    : isPaidStep
      ? `Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em ${formattedDate}.`
      : `Você iniciou o processo de otimização de currículo na Applin em ${formattedDate}. Este é o funil de lembretes da Applin.`;

  return `${nameSalutation}\n\n` +
    bodyContent +
    `Acesse o link:\n` +
    `${ctaLink}\n\n` +
    `— Equipe Applin\n\n` +
    `--------------------------------------------------\n` +
    `${footerText}\n` +
    `Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".`;
}
