import { EmailCampaignType } from '../../../core/email-campaigns/entities/email-campaign-record.entity';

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
}

export function buildPaywallRecoverySubject(
  type: EmailCampaignType = 'paywall_recovery_1',
): string {
  if (type === 'paywall_recovery_2') {
    return 'Por que 7 em cada 10 currículos são eliminados antes de um humano ler';
  }
  if (type === 'paywall_recovery_3') {
    return 'Você viu o score de compatibilidade do seu currículo?';
  }
  if (type === 'paywall_recovery_4') {
    return 'Menos que um café. Garantia de 7 dias.';
  }
  if (type === 'paywall_recovery_5') {
    return 'Sua versão otimizada expira amanhã';
  }
  if (type === 'paid_customer_usage_check') {
    return 'Você já usou seu currículo em alguma vaga?';
  }
  if (type === 'paid_customer_feedback') {
    return 'Como foi a experiência com o currículo Applin?';
  }
  if (type === 'paid_customer_testimonial_request') {
    return 'Posso compartilhar sua experiência com o Applin?';
  }
  if (type === 'paid_customer_repurchase_soft') {
    return 'Aplicando para mais de uma vaga? Cada uma precisa de um currículo diferente.';
  }
  if (type === 'paid_customer_reactivation') {
    return 'Ainda na busca? Sua última versão pode estar desatualizada.';
  }

  return 'Sua versão otimizada expira em 7 dias';
}

export function buildPaywallRecoveryHtml(
  input: PaywallRecoveryTemplateInput,
): string {
  const type = input.type || 'paywall_recovery_1';
  const nameSalutation = input.candidateName ? `Olá, ${input.candidateName}!` : 'Olá!';
  const formattedDate = input.generatedAt.toLocaleDateString('pt-BR');
  const baseFrontUrl = input.frontendUrl || 'https://applin.com.br';
  const campaignId = input.campaignId || '';
  const price = input.price || 'R$ 9,90';

  let bodyContent = '';
  let ctaButtonText = 'Ver meu currículo adaptado &rarr;';
  let mainCtaUrl = input.checkoutUrl;

  if (type === 'paid_customer_usage_check') {
    mainCtaUrl = input.checkoutUrl;
    ctaButtonText = 'Ver meu currículo';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Seu currículo otimizado com IA está liberado e pronto para uso. Gostaríamos de saber se você já usou ele em alguma candidatura real.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px; font-weight: 600;">
        Você já se candidatou usando este currículo?
      </p>
      <div style="margin: 20px 0; text-align: center; display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=yes" style="display: inline-block; padding: 10px 20px; background-color: #2f855a; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">
          Sim, já usei
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=no" style="display: inline-block; padding: 10px 20px; background-color: #4a5568; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">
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
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Queremos entender o impacto do seu novo currículo. O documento gerado pela Applin ficou melhor que o seu currículo original?
      </p>

      <div style="margin: 20px 0; text-align: left; display: flex; flex-direction: column; gap: 8px;">
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=much_better" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
          Muito melhor
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=somewhat_better" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
          Um pouco melhor
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=equal" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
          Igual
        </a>
        <a href="${baseFrontUrl}/feedback?id=${campaignId}&answer=worse" style="display: block; padding: 10px 16px; background-color: #edf2f7; color: #2d3748; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; border: 1px solid #e2e8f0;">
          Pior
        </a>
      </div>
    `;
  } else if (type === 'paid_customer_testimonial_request') {
    mainCtaUrl = `${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial`;
    ctaButtonText = 'Compartilhar minha experiência &rarr;';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Vimos que você gostou do resultado. Fico feliz que tenha funcionado.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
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
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        O currículo que você gerou foi calibrado especificamente para aquela vaga: palavras-chave, posicionamento das competências e ordem das experiências.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        <strong>Um currículo otimizado para Vaga A pode ter uma pontuação baixa na triagem de Vaga B.</strong>
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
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
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Busca ativa de emprego é desgastante. Se você ainda não fechou uma posição, saiba que isso é mais comum do que parece e raramente é falta de competência.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        O mercado muda rápido. As vagas que existem hoje têm descrições diferentes das de 30 dias atrás. <strong>Um currículo calibrado para a vaga certa, no momento certo, faz diferença real na triagem.</strong>
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Quando encontrar a próxima oportunidade, estamos aqui.
      </p>
      <p style="font-size: 14px; color: #2f855a; font-weight: 500; margin-bottom: 24px;">
        ${price}. Resultado em minutos.
      </p>
    `;
  } else if (type === 'paywall_recovery_2') {
    ctaButtonText = 'Ver meu relatório de compatibilidade &rarr;';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        A maioria das empresas usa sistemas ATS (Applicant Tracking System) para filtrar candidaturas automaticamente, antes de qualquer recrutador ver seu nome.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        O critério principal? <strong>Correspondência de palavras-chave com a descrição da vaga.</strong>
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Um currículo genérico, mesmo com boa experiência, pode ser descartado porque usou "gestão de equipes" quando a vaga pede "liderança de squads".
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px;">
        O seu currículo já foi reescrito com as palavras-chave exatas desta vaga. <strong style="color: #2f855a;">Ao desbloquear, você vê quais termos entraram, quais ainda faltam e recebe o PDF, o DOCX e o relatório ATS completo.</strong>
      </p>
    `;
  } else if (type === 'paywall_recovery_3') {
    ctaButtonText = 'Ver meu score &rarr;';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Quando a IA analisou sua candidatura, calculou um score de compatibilidade entre o seu perfil e a vaga.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Esse número indica a probabilidade de o seu currículo passar pela triagem automática.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        <strong>Também identificou os pontos exatos que estavam reduzindo sua pontuação</strong>: palavras ausentes, seções mal posicionadas e habilidades não destacadas.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px;">
        Essas informações estão no seu relatório. <strong style="color: #2f855a;">Desbloqueie por ${price} e receba o PDF, o DOCX e a leitura completa do que está segurando sua pontuação.</strong>
      </p>
    `;
  } else if (type === 'paywall_recovery_4') {
    ctaButtonText = `Baixar agora por ${price} &rarr;`;
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 8px;">
        Currículo profissional num serviço tradicional: R$ 150 a R$ 400.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 8px;">
        Consultoria de RH para revisão: R$ 200+.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        <strong>Applin: ${price}.</strong>
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Sua versão otimizada já está salva. O que falta é desbloquear o PDF, o DOCX editável e o relatório ATS completo.
      </p>
      <p style="font-size: 15px; color: #2f855a; font-weight: bold; margin-bottom: 16px;">
        Se não ficar satisfeito com o resultado, devolvemos o valor. Sem perguntas.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px;">
        O acesso a esta versão expira em 7 dias a partir da geração.
      </p>
    `;
  } else if (type === 'paywall_recovery_5') {
    ctaButtonText = 'Acessar antes que expire &rarr;';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Sua versão otimizada fica disponível por 7 dias a partir da geração.
      </p>
      <p style="font-size: 15px; color: #c53030; margin-bottom: 16px;">
        <strong>Amanhã, este acesso expira.</strong>
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        Se ainda quiser liberar o PDF, o DOCX editável e o relatório ATS completo desta vaga, este é o último momento.
      </p>
      <p style="font-size: 15px; color: #2f855a; font-weight: bold; margin-bottom: 24px;">
        ${price}. Garantia de 7 dias.
      </p>
    `;
  } else {
    ctaButtonText = 'Liberar PDF, DOCX e relatório &rarr;';
    bodyContent = `
      <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">${nameSalutation}</p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        A IA analisou a vaga e reescreveu seu currículo em 3 frentes:
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 6px;">
        <strong>Palavras-chave ATS</strong> inseridas onde o algoritmo de triagem procura.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 6px;">
        <strong>Competências reposicionadas</strong> para destacar o que mais importa nesta vaga.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        <strong>Score de compatibilidade</strong> calculado e disponível para você no relatório.
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
        <strong style="color: #2f855a;">Sua versão otimizada fica disponível por 7 dias a partir de hoje.</strong>
      </p>
      <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px;">
        Ao desbloquear agora, você recebe o PDF final, o DOCX editável e o relatório ATS completo desta vaga.
      </p>
    `;
  }

  const footerText = type.startsWith('paywall_recovery')
    ? `Você gerou esta versão otimizada na Applin em ${formattedDate}. Este é o funil de lembretes da Applin.`
    : `Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em ${formattedDate}.`;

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
          Caso deseje, você pode <a href="${input.unsubscribeUrl ?? `https://api.applin.com.br/email-campaigns/unsubscribe?token=invalid`}" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
        </p>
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
      `A maioria das empresas usa sistemas ATS (Applicant Tracking System) para filtrar candidaturas automaticamente, antes de qualquer recrutador ver seu nome.\n\n` +
      `O critério principal? Correspondência de palavras-chave com a descrição da vaga.\n\n` +
      `Um currículo genérico, mesmo com boa experiência, pode ser descartado porque usou "gestão de equipes" quando a vaga pede "liderança de squads".\n\n` +
      `O seu currículo já foi reescrito com as palavras-chave exatas desta vaga. Ao desbloquear, você vê quais termos entraram, quais ainda faltam e recebe o PDF, o DOCX e o relatório ATS completo.\n\n`;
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
      `Se não ficar satisfeito com o resultado, devolvemos o valor. Sem perguntas.\n\n` +
      `O acesso a esta versão expira em 7 dias a partir da geração.\n\n`;
  } else if (type === 'paywall_recovery_5') {
    bodyContent =
      `Sua versão otimizada fica disponível por 7 dias a partir da geração.\n\n` +
      `Amanhã, este acesso expira.\n\n` +
      `Se ainda quiser liberar o PDF, o DOCX editável e o relatório ATS completo desta vaga, este é o último momento.\n\n` +
      `${price}. Garantia de 7 dias.\n\n`;
  } else {
    bodyContent =
      `A IA analisou a vaga e reescreveu seu currículo em 3 frentes:\n\n` +
      `Palavras-chave ATS inseridas onde o algoritmo de triagem procura.\n` +
      `Competências reposicionadas para destacar o que mais importa nesta vaga.\n` +
      `Score de compatibilidade calculado e disponível para você no relatório.\n\n` +
      `Sua versão otimizada fica disponível por 7 dias a partir de hoje.\n\n` +
      `Ao desbloquear agora, você recebe o PDF final, o DOCX editável e o relatório ATS completo desta vaga.\n\n`;
  }

  const footerText = type.startsWith('paywall_recovery')
    ? `Você gerou esta versão otimizada na Applin em ${formattedDate}. Este é o funil de lembretes da Applin.`
    : `Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em ${formattedDate}.`;

  return (
    `${nameSalutation}\n\n` +
    bodyContent +
    `Acesse o link:\n` +
    `${ctaLink}\n\n` +
    `- Equipe Applin\n\n` +
    `--------------------------------------------------\n` +
    `${footerText}\n` +
    `Para cancelar inscrição acesse: ${input.unsubscribeUrl ?? 'https://api.applin.com.br/email-campaigns/unsubscribe?token=invalid'}`
  );
}
