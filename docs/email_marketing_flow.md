# Arquitetura e Fluxo de Email Marketing — Applin

Este documento detalha o funcionamento de ponta a ponta das réguas de e-mails para **Clientes Não-Pagantes (Recuperação de Paywall)** e **Clientes Pagantes (Engajamento e Recompra)** no Applin. Ele serve como referência para revisões de engenharia, auditoria de privacidade (LGPD) e futuras otimizações de copywriting.

---

## 1. Funil de Recuperação de Paywall (Clientes Não-Pagantes)

Este funil é ativado quando um usuário gera um currículo otimizado de forma gratuita/preview, informa o e-mail e fornece consentimento explícito.

### Fluxo de Gatilhos e Atrasos
* **Gatilho**: Finalização da geração pública do currículo (`POST /resumes/public/generate`).
* **Cancelamento**:
  * Se o usuário realizar o pagamento do Pix/Cartão, a rotina `cancelByResumeId` marca todas as campanhas pendentes como `CANCELLED` (razão: `payment_approved`).
  * Se o usuário gerar um novo currículo para o mesmo e-mail, as campanhas antigas são canceladas e uma nova régua de 3 e-mails é agendada (razão: `new_resume_generated`).

### Linha do Tempo e Cópias Completas

Cada modelo de e-mail possui uma versão HTML (com estilo premium, branding centralizado, botões HSL elegantes e tipografia sans-serif) e uma versão de texto puro (Plain Text) para acessibilidade e compatibilidade com leitores simples.

---

#### E-mail 1 — Lembrete de Currículo Pronto
* **Tipo**: `paywall_recovery_1`
* **Tempo**: 2 horas após a geração (atraso customizável via `EMAIL_RECOVERY_1_DELAY_MS`).
* **Assunto**: `Seu currículo adaptado está pronto — falta um passo`
* **CTA Principal**: `Ver meu currículo adaptado &rarr;` (URL: `${checkoutUrl}`)
* **Corpo Exato (HTML)**:
  ```html
  <!-- Estrutura Principal -->
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou simplesmente "Olá!" se não extraído)</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Seu currículo foi adaptado com base na vaga que você enviou e está esperando por você.
    </p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px;">
      Analisamos a descrição da vaga e ajustamos o seu perfil para destacar as experiências mais relevantes para essa oportunidade. O resultado está pronto — você só precisa liberar o download.
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${checkoutUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Ver meu currículo adaptado &rarr;
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você iniciou o processo de otimização de currículo na Applin em [Data]. Este é o funil de lembretes da Applin.
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Seu currículo foi adaptado com base na vaga que você enviou e está esperando por você.

  Analisamos a descrição da vaga e ajustamos o seu perfil para destacar as experiências mais relevantes para essa oportunidade. O resultado está pronto — você só precisa liberar o download.

  Acesse o link:
  ${checkoutUrl}

  — Equipe Applin

  --------------------------------------------------
  Você iniciou o processo de otimização de currículo na Applin em [Data]. Este é o funil de lembretes da Applin.
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

#### E-mail 2 — Autoridade e Prova Social
* **Tipo**: `paywall_recovery_2`
* **Tempo**: 24 horas após a geração (atraso customizável via `EMAIL_RECOVERY_2_DELAY_MS`).
* **Assunto**: `Como o Lucas conseguiu uma entrevista em 4 dias 🚀`
* **CTA Principal**: `Ver meu currículo adaptado &rarr;` (URL: `${checkoutUrl}`)
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Queremos te contar a história do Lucas, um de nossos usuários. Ele estava enviando dezenas de currículos e não recebia retorno de nenhuma empresa.
    </p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      O erro não era a experiência dele, mas sim o fato de que o currículo dele não estava adaptado às palavras-chave que os robôs de recrutamento (ATS) buscam.
    </p>

    <p style="font-size: 15px; color: #4a5568; margin-bottom: 24px;">
      Depois de otimizar seu currículo na <strong>Applin</strong> para uma vaga específica, <strong>ele conseguiu sua primeira entrevista em apenas 4 dias</strong>. A IA ajustou as competências de forma ética e precisa. O seu currículo otimizado também já está pronto. Que tal dar esse passo hoje?
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${checkoutUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Ver meu currículo adaptado &rarr;
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você iniciou o processo de otimização de currículo na Applin em [Data]. Este é o funil de lembretes da Applin.
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Queremos te contar a história do Lucas, um de nossos usuários. Ele estava enviando dezenas de currículos e não recebia retorno de nenhuma empresa.

  O erro não era a experiência dele, mas sim o fato de que o currículo dele não estava adaptado às palavras-chave que os robôs de recrutamento (ATS) buscam.

  Depois de otimizar seu currículo na Applin para uma vaga específica, ele conseguiu sua primeira entrevista em apenas 4 dias. A IA ajustou as competências de forma ética e precisa. O seu currículo otimizado também já está pronto. Que tal dar esse passo hoje?

  Acesse o link:
  ${checkoutUrl}

  — Equipe Applin

  --------------------------------------------------
  Você iniciou o processo de otimização de currículo na Applin em [Data]. Este é o funil de lembretes da Applin.
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

#### E-mail 3 — Quebra de Objeções e Escassez (LGPD)
* **Tipo**: `paywall_recovery_3`
* **Tempo**: 48 horas após a geração (atraso customizável via `EMAIL_RECOVERY_3_DELAY_MS`).
* **Assunto**: `Seu currículo ainda está disponível — acesse agora`
* **CTA Principal**: `Ver meu currículo adaptado &rarr;` (URL: `${checkoutUrl}`)
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Muitas pessoas nos perguntam: <em>"A Applin realmente funciona?"</em> Sim! Nossa inteligência artificial analisa a vaga desejada e reestrutura seu currículo para passar pelos filtros automáticos de RH com máxima pontuação.
    </p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Além disso, você conta com suporte prioritário e garantia incondicional de reembolso por 7 dias.
    </p>

    <p style="font-size: 15px; color: #c53030; font-weight: bold; margin-bottom: 24px;">
      ⚠️ IMPORTANTE: Este é o último lembrete do seu currículo otimizado. Se você quiser continuar, acesse seu link seguro abaixo.
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${checkoutUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Ver meu currículo adaptado &rarr;
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você gerou este currículo na Applin em [Data]. Este é o último lembrete que enviaremos sobre esta otimização.
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Muitas pessoas nos perguntam: "A Applin realmente funciona?" Sim! Nossa inteligência artificial analisa a vaga desejada e reestrutura seu currículo para passar pelos filtros automáticos de RH com máxima pontuação.

  Além disso, você conta com suporte prioritário e garantia incondicional de reembolso por 7 dias.

  ⚠️ IMPORTANTE: Este é o último lembrete do seu currículo otimizado. Se você quiser continuar, acesse seu link seguro abaixo.

  Acesse o link:
  ${checkoutUrl}

  — Equipe Applin

  --------------------------------------------------
  Você gerou este currículo na Applin em [Data]. Este é o último lembrete que enviaremos sobre esta otimização.
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

## 2. Funil de Relacionamento e Recompra (Clientes Pagantes)

Este funil é disparado assim que o pagamento do Pix ou Cartão de Crédito é compensado com sucesso.

### Fluxo de Gatilhos e Atrasos
* **Gatilho**: Confirmação do pagamento processado (`APPROVED_CREDITED`) no webhook de faturamento (`deliverMicroSaasProduct`).
* **Cancelamento**:
  * Se o cliente realizar uma nova compra (recompra), a sequência antiga é inteiramente cancelada e substituída por uma nova régua (razão: `new_resume_generated`).

### Linha do Tempo e Cópias Completas

#### E-mail 1 — Verificação de Uso
* **Tipo**: `paid_customer_usage_check`
* **Tempo**: 3 dias após a compra (atraso customizável via `EMAIL_PAID_USAGE_DELAY_MS`).
* **Assunto**: `Você já usou seu currículo em alguma vaga?`
* **CTA Principal**: `Ver meu currículo` (URL: `${checkoutUrl}`)
* **Botões de Resposta Rápida (HTML)**:
  * `👍 Sim, já usei` &rarr; Encaminha para: `${baseFrontUrl}/feedback?id=${campaignId}&answer=yes`
  * `👎 Ainda não usei` &rarr; Encaminha para: `${baseFrontUrl}/feedback?id=${campaignId}&answer=no`
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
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

    <div style="margin: 32px 0; text-align: center;">
      <a href="${checkoutUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Ver meu currículo
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Seu currículo otimizado com IA está liberado e pronto para uso! Gostaríamos de saber se você já usou ele em alguma candidatura de vaga real.

  Você já se candidatou?
  - Sim, já usei: ${baseFrontUrl}/feedback?id=${campaignId}&answer=yes
  - Ainda não usei: ${baseFrontUrl}/feedback?id=${campaignId}&answer=no

  Acesse o link:
  ${checkoutUrl}

  — Equipe Applin

  --------------------------------------------------
  Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

#### E-mail 2 — Coleta de Avaliação (Net Promoter Score / NPS)
* **Tipo**: `paid_customer_feedback`
* **Tempo**: 7 dias após a compra (atraso customizável via `EMAIL_PAID_FEEDBACK_DELAY_MS`).
* **Assunto**: `O currículo ficou melhor que o seu original?`
* **CTA Principal**: `Responder feedback rápido` (URL: `${baseFrontUrl}/feedback?id=${campaignId}`)
* **Opções de NPS (HTML)**:
  * `🟢 Muito melhor` &rarr; `${baseFrontUrl}/feedback?id=${campaignId}&answer=much_better`
  * `🟡 Um pouco melhor` &rarr; `${baseFrontUrl}/feedback?id=${campaignId}&answer=somewhat_better`
  * `⚪ Igual` &rarr; `${baseFrontUrl}/feedback?id=${campaignId}&answer=equal`
  * `🔴 Pior` &rarr; `${baseFrontUrl}/feedback?id=${campaignId}&answer=worse`
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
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

    <div style="margin: 32px 0; text-align: center;">
      <a href="${baseFrontUrl}/feedback?id=${campaignId}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Responder feedback rápido
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Queremos entender o impacto do seu novo currículo. O documento gerado pela Applin ficou melhor que o seu currículo original?

  - Muito melhor: ${baseFrontUrl}/feedback?id=${campaignId}&answer=much_better
  - Um pouco melhor: ${baseFrontUrl}/feedback?id=${campaignId}&answer=somewhat_better
  - Igual: ${baseFrontUrl}/feedback?id=${campaignId}&answer=equal
  - Pior: ${baseFrontUrl}/feedback?id=${campaignId}&answer=worse

  Acesse o link:
  ${baseFrontUrl}/feedback?id=${campaignId}

  — Equipe Applin

  --------------------------------------------------
  Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

#### E-mail 3 — Solicitação de Depoimento (Condicional)
* **Tipo**: `paid_customer_testimonial_request`
* **Tempo**: 10 dias após a compra (atraso customizável via `EMAIL_PAID_TESTIMONIAL_DELAY_MS`).
* **Assunto**: `Posso usar seu feedback sobre o Applin?`
* **CTA Principal**: `Enviar depoimento` (URL: `${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial`)
* **Regra de Supressão**: Se houver alguma campanha com `interactionAnswer === 'worse'`, o cron runner cancela automaticamente este envio.
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Muito obrigado por usar a Applin! Vimos que você teve uma boa experiência com o currículo otimizado.
    </p>
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Gostaríamos de pedir a sua autorização para usar um comentário curto seu como depoimento em nosso site.
    </p>
    <p style="font-size: 14px; color: #718096; margin-bottom: 24px;">
      Exibir seu nome, foto e link do LinkedIn é totalmente opcional e você pode escolher não divulgar essas informações.
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Enviar depoimento
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Muito obrigado por usar a Applin! Vimos que você teve uma boa experiência com o currículo otimizado. Gostaríamos de pedir sua autorização para usar um comentário curto como depoimento em nosso site. Exibir nome, foto e LinkedIn é opcional.

  Acesse o link:
  ${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial

  — Equipe Applin

  --------------------------------------------------
  Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

#### E-mail 4 — Estímulo de Recompra Suave (Soft Repurchase)
* **Tipo**: `paid_customer_repurchase_soft`
* **Tempo**: 14 dias após a compra (atraso customizável via `EMAIL_PAID_REPURCHASE_DELAY_MS`).
* **Assunto**: `Está aplicando para outras vagas?`
* **CTA Principal**: `Adaptar currículo para outra vaga` (URL: `${baseFrontUrl}/canvas`)
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Se você está se candidatando para mais de uma oportunidade, lembre-se: <strong>cada vaga exige palavras-chave e competências diferentes</strong>.
    </p>
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      O seu currículo anterior foi otimizado sob medida para uma vaga específica. Caso encontre outra oportunidade interessante, recomendamos gerar uma nova versão adaptada para ela, aumentando consideravelmente suas chances com o recrutador.
    </p>
    <p style="font-size: 14px; color: #718096; margin-bottom: 24px;">
      (Dica: Mantenha seus currículos sempre adaptados de acordo com a vaga do momento).
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${baseFrontUrl}/canvas" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Adaptar currículo para outra vaga
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  Se você está se candidatando para mais de uma oportunidade, lembre-se: cada vaga exige palavras-chave e competências diferentes. O seu currículo anterior foi otimizado sob medida para uma vaga específica. Recomendamos gerar uma nova versão adaptada para cada oportunidade.

  Acesse o link:
  ${baseFrontUrl}/canvas

  — Equipe Applin

  --------------------------------------------------
  Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

#### E-mail 5 — Reativação por Tempo (Active Candidate Reactivation)
* **Tipo**: `paid_customer_reactivation`
* **Tempo**: 30 dias após a compra (atraso customizável via `EMAIL_PAID_REACTIVATION_DELAY_MS`).
* **Assunto**: `Ainda procurando oportunidades?`
* **CTA Principal**: `Gerar novo currículo` (URL: `${baseFrontUrl}/canvas`)
* **Corpo Exato (HTML)**:
  ```html
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6; padding: 20px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
    <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #edf2f7; padding-bottom: 16px;">
      <span style="font-size: 24px; font-weight: bold; color: #1a202c; letter-spacing: -0.5px;">Applin</span>
    </div>
    
    <p style="font-size: 16px; font-weight: 500; margin-bottom: 16px;">Olá, [Nome do Candidato]! (ou "Olá!")</p>
    
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      A sua busca por novas oportunidades profissionais continua ativa?
    </p>
    <p style="font-size: 15px; color: #4a5568; margin-bottom: 16px;">
      Lembre-se de que a melhor estratégia na busca ativa é a adaptação contínua. Você pode enviar a descrição de uma nova vaga e deixar que nossa inteligência artificial faça os ajustes técnicos.
    </p>
    <p style="font-size: 13px; color: #718096; margin-bottom: 24px;">
      Nós protegemos sua privacidade e não usamos falsas promessas de aprovação.
    </p>

    <div style="margin: 32px 0; text-align: center;">
      <a href="${baseFrontUrl}/canvas" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; transition: background-color 0.2s;">
        Gerar novo currículo
      </a>
    </div>

    <p style="font-size: 14px; color: #718096; margin-top: 32px;">
      &mdash; Equipe Applin
    </p>

    <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 32px 0 16px 0;">
    
    <div style="font-size: 11px; color: #a0aec0; text-align: center; line-height: 1.5;">
      <p style="margin: 0 0 8px 0;">
        Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
      </p>
      <p style="margin: 0;">
        Caso deseje, você pode <a href="mailto:unsubscribe@applin.com.br?subject=unsubscribe" style="color: #d99a00; text-decoration: underline;">cancelar inscrição</a> para não receber mais comunicações deste tipo.
      </p>
    </div>
  </div>
  ```
* **Corpo Exato (Texto Puro)**:
  ```text
  Olá, [Nome do Candidato]! (ou "Olá!")

  A sua busca por novas oportunidades profissionais continua ativa? Lembre-se de que a melhor estratégia na busca ativa é a adaptação contínua. Você pode enviar a descrição de uma nova vaga e deixar que nossa inteligência artificial faça os ajustes técnicos.

  Acesse o link:
  ${baseFrontUrl}/canvas

  — Equipe Applin

  --------------------------------------------------
  Você recebeu este e-mail porque adquiriu uma otimização de currículo na Applin em [Data].
  Para cancelar inscrição: envie um e-mail para unsubscribe@applin.com.br com o assunto "unsubscribe".
  ```

---

## 3. Fluxo de Coleta e Persistência de Feedback

### A. Página Frontend de Captura (`/feedback`)
A captura de interações de feedback de e-mail é centralizada na rota dinâmica do Next.js:
[page.tsx](file:///c:/Users/GenildoBurgosBarros/Documents/Documentacao/applin/apps/front/src/app/feedback/page.tsx)

#### Parâmetros de Query String Aceitos:
* `id` (obrigatório): O identificador único da campanha de e-mail (ex: `camp_32e8b28f...`).
* `answer` (opcional): A resposta curta pré-selecionada. Exemplos: `yes` / `no` (Email 1) ou `much_better` / `somewhat_better` / `equal` / `worse` (Email 2).
* `type` (opcional): Define o tipo de fluxo. Se `type === 'testimonial'`, a página renderiza diretamente o formulário completo de depoimento para o site.

#### Lógica de Renderização e Fluxo:
1. **Feedback Direto (Sim/Não - E-mail 1)**:
   * Ao clicar nos links 👍/👎 do e-mail de verificação de uso, a página é carregada com `id=CAMP_ID&answer=yes` (ou `no`).
   * A chamada `POST /email-campaigns/interact` é enviada automaticamente no carregamento via `useEffect`. O usuário vê uma tela amigável de agradecimento.
2. **Feedback Detalhado (Avaliação Comparativa - E-mail 2)**:
   * Ao clicar na escala qualitativa do e-mail, a página é carregada com a resposta escolhida no parâmetro `answer`.
   * Como a resposta exige um detalhamento (NPS), o componente renderiza uma tela de "O que mais ajudou?", oferecendo opções como *Currículo adaptado para a vaga*, *PDF profissional*, *Análise detalhada*, *Clareza do texto* ou *Outro*.
   * Ao submeter o formulário, o frontend faz o POST enviando a resposta original e o motivo selecionado no payload.
3. **Solicitação de Depoimento (E-mail 3)**:
   * Ao acessar o link com `type=testimonial`, a página renderiza um formulário completo e amigável:
     * **Nome** (Opcional)
     * **Cargo / Área de Atuação** (Opcional)
     * **Link do LinkedIn** (Opcional)
     * **Depoimento Curto** (Obrigatório, textarea)
     * **Checkbox de Autorização de uso público** (Obrigatório para submissão)
   * Após o envio, o payload é enviado com `answer: 'testimonial_submitted'` e o formulário serializado no campo `reason` em formato JSON.

---

### B. Integração com a API Backend
A requisição é enviada para o endpoint público:
* **Rota**: `POST /email-campaigns/interact`
* **Controlador**: `EmailCampaignsController` no arquivo [email-campaigns.controller.ts](file:///c:/Users/GenildoBurgosBarros/Documents/Documentacao/applin/apps/api/src/core/email-campaigns/email-campaigns.controller.ts)
* **Serviço**: `EmailCampaignsService.registerInteraction(campaignId, answer, reason)` em [email-campaigns.service.ts](file:///c:/Users/GenildoBurgosBarros/Documents/Documentacao/applin/apps/api/src/core/email-campaigns/email-campaigns.service.ts)

---

### C. Persistência no Banco de Dados (DynamoDB)
O feedback coletado **não** é salvo em uma tabela separada. Em vez disso, ele é persistido diretamente no registro existente da campanha de e-mail na tabela `email_campaigns` do DynamoDB.

Ao receber a requisição, o serviço executa um comando `UpdateCommand` para atualizar o registro da chave primária `id = campaignId`:

* `interactionAnswer`: Armazena a resposta bruta (`yes`, `no`, `much_better`, `somewhat_better`, `equal`, `worse`, ou `testimonial_submitted`).
* `interactionReason`: Armazena a justificativa complementar (ex: `"PDF profissional"`) ou o objeto JSON serializado contendo o depoimento completo para exibição no site:
  ```json
  {
    "name": "Lucas Silva",
    "role": "Desenvolvedor Frontend",
    "comment": "Consegui passar na triagem da vaga dos meus sonhos em poucos dias!",
    "linkedin": "linkedin.com/in/lucas-silva",
    "authorized": true
  }
  ```
* `interactedAt`: Registra o timestamp UNIX em milissegundos do momento em que a interação foi gravada.
* `updatedAt`: Registra o timestamp de última alteração do registro.

---

## 4. Engenharia e Banco de Dados (DynamoDB)

### Modelo de Dados (`email_campaigns` Table)

| Nome do Campo | Tipo DynamoDB | Descrição |
|---|---|---|
| `id` | `String` (Hash Key) | Chave primária única, prefixada com `camp_`. |
| `email` | `String` | E-mail do usuário (GSI `EmailIndex` para busca de histórico). |
| `resumeId` | `String` | ID do currículo otimizado (GSI `ResumeIdIndex` para cancelamento rápido). |
| `type` | `String` | Tipo da campanha (ex: `paywall_recovery_1`, `paid_customer_feedback`). |
| `status` | `String` | Estado: `SCHEDULED`, `PROCESSING`, `SENT`, `CANCELLED`, `FAILED`. |
| `scheduledFor` | `Number` (Range Key) | Timestamp UNIX em ms de quando o e-mail deve ser processado. |
| `consentGiven` | `Boolean` | Flag de consentimento LGPD (não-pagantes). |
| `candidateName` | `String` (Optional) | Nome extraído do currículo para personalização de saudações. |
| `publicEditToken` | `String` (Optional) | Token de segurança que valida acesso e restauração segura. |
| `interactionAnswer`| `String` (Optional) | Resposta capturada (ex: `yes`, `no`, `much_better`, `worse`, etc.). |
| `interactionReason`| `String` (Optional) | Resposta aberta ou escolha complementar (ex: `ats_optimization` ou dados do depoimento serializados). |
| `interactedAt` | `Number` (Optional) | Data UNIX em ms da resposta do usuário. |
| `cancelReason` | `String` (Optional) | Motivo: `payment_approved`, `new_resume_generated`, `manual`. |
| `ttl` | `Number` | Expiração padrão DynamoDB (90 dias após conclusão/cancelamento). |

---

## 5. O Sistema de Execução (Cron Runner)

O processamento automático ocorre através de uma rotina agendada via `@Cron` a cada 15 minutos:
1. **Query**: Busca na tabela DynamoDB usando a chave `status = 'SCHEDULED'` e condição `scheduledFor <= Date.now()` (GSI `StatusScheduledIndex`).
2. **Lock Concorrente**: Para cada item localizado, tenta atualizar o status de `SCHEDULED` para `PROCESSING`. Se a `ConditionExpression` falhar, significa que outra réplica de processamento da API já assumiu o envio (garante concorrência distribuída multi-servidor).
3. **Checagem de Supressão (Amazon SES)**: Realiza chamada na API de supressões do Amazon SES. Se o e-mail estiver na lista de descadastro, altera o status para `CANCELLED` (razão: `unsubscribed`) e encerra.
4. **Filtro de Depoimento**: Se o tipo for `paid_customer_testimonial_request`, faz a query do histórico do cliente no DynamoDB e cancela o disparo se houver registros com resposta `'worse'`.
5. **Envio e Conclusão**: Dispara o e-mail correspondente via Amazon SES com cabeçalhos nativos de cancelamento de um clique (`List-Unsubscribe` e `List-Unsubscribe-Post`). Em caso de sucesso, o status é alterado para `SENT`. Se falhar, é marcado como `FAILED`.

---

## 6. Visualização Administrativa (Painel de Métricas)

Os logs de performance de e-mails são agregados dinamicamente no painel administrativo `/admin` nas seguintes métricas chaves:
* **Agendados (Scheduled)**: Número de e-mails em fila de espera para envio automático.
* **Enviados (Sent)**: Total de e-mails despachados com sucesso.
* **Convertidos / Cancelados por Pagamento (Cancelled By Payment)**: E-mails que foram cancelados na fila porque o usuário concluiu a compra do Pix/Cartão antes do tempo de disparo.
* **Falhas (Failed)**: Registros onde a API do Amazon SES rejeitou ou o servidor de e-mail falhou em despachar.
* **Taxa de Recuperação de Paywall**: Cálculo dinâmico da eficiência de conversão da recuperação de paywall (`Convertidos / Total do funil`).
