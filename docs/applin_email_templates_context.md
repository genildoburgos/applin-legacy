# Contexto e Estrutura dos E-mails da Applin

Este documento serve como especificação e guia de contexto para auditoria e revisão de copywriting dos fluxos de e-mail da **Applin**. Ele descreve o modelo de negócio, as regras técnicas de entrega, a reputação de envio e o conteúdo literal (HTML e Texto Puro) de todos os e-mails integrados no produto.

---

## 1. Contexto do Projeto Applin

### O que é a Applin?
A **Applin** é uma ferramenta de otimização de currículos para sistemas de triagem automática (**ATS - Applicant Tracking Systems**) usada por grandes empresas (ex: Itaú, Ambev, Magazine Luiza). A plataforma ajusta o texto do currículo do candidato em menos de 2 minutos para incluir as palavras-chave necessárias da vaga alvo, sem mentiras ou fraudes de formatação, aumentando as chances de passar no filtro inicial do recrutador.

### Modelo de Negócios (Micro-SaaS Transacional por Uso)
1. **Atração e Geração Gratuita (`/canvas`):** O usuário acessa a plataforma, insere seu e-mail, envia seu currículo original (PDF, DOCX ou texto) e cola a descrição da vaga de interesse. A IA processa a otimização em tempo real e apresenta um score de alinhamento ATS básico e uma prévia visual do currículo.
2. **Paywall de Desbloqueio (R$ 19,00):** Detalhes da análise (palavras-chave ausentes, sugestões de melhoria em seções) são exibidos borrados sob um paywall. O usuário realiza um pagamento único configurável via `BILLING_MICRO_SAAS_PRICE` (valor atual R$ 19,00 no Brasil, Mercado Pago — Pix ou Cartão) ou `STRIPE_MICRO_SAAS_PRICE_USD` (Internacional, Stripe — Cartão). O gateway é selecionado automaticamente pelo frontend.
3. **Entrega Automatizada:** O webhook do Mercado Pago notifica o backend, que gera em segundos o PDF finalizado e o arquivo DOCX editável. Os arquivos são salvos na AWS S3 e enviados como links temporários (7 dias de expiração) direto no e-mail do usuário via **Amazon SES**.

### Arquitetura de Shadow Profiles (Contas Sem Senha)
Para remover a fricção de registro (cadastro, verificação de senha), a Applin cria perfis anônimos baseados no e-mail higienizado do usuário, usando a chave `anon_{email_sanitizado}` no banco de dados. Um token público temporário de edição (`publicEditToken`) é enviado via parâmetro de URL (`&token=...`) permitindo que o navegador do usuário edite o currículo até que a compra seja feita.

---

## 2. Estratégia de Entregabilidade dos E-mails

Para evitar filtros de spam e abas de "Promoções", o sistema de e-mails da Applin é dividido rigidamente em dois modos de exibição no arquivo `master-layout.ts`:

### Modo 1: `PERSONAL_PLAIN` (Marketing / Recuperação / Leads)
*   **Aparência:** Parece um e-mail escrito à mão de uma pessoa real.
*   **Elementos:** Sem logo da empresa no cabeçalho, sem botões de cores chamativas, sem tabelas complexas ou layouts pesados. O link de ação (CTA) é apresentado como um link azul clássico sublinhado.
*   **Assinatura:** Assinatura humanizada no rodapé ("— Genildo").
*   **Propósito:** Garantir a entrega direta na aba **Principal** do Gmail/Outlook.
*   **Compliance:** Contém link de opt-out (unsubscribe) seguro assinado com HMAC-SHA256 no rodapé. Inclui cabeçalhos de descadastramento em um clique (RFC 8058 List-Unsubscribe) em 100% dos e-mails enviados a partir de MAIL_FROM_MARKETING, sem exceção (desde o e-mail 1 de recovery e a captura de lead). A política de privacidade declara explicitamente os usos de e-mail do usuário.

### Modo 2: `BRANDED_TRANSACTIONAL` (Pagamentos / Entrega de Arquivos)
*   **Aparência:** E-mail de marca formal e institucional.
*   **Elementos:** Logotipo discreto no topo (`cid:logo-full`), container com borda fina estilizada e botões de chamada para ação estruturados.
*   **Propósito:** Utilizado **apenas** quando o usuário já pagou ou realizou uma ação transacional forte (gerou pedido). A identidade visual de marca passa seriedade e confiança na entrega dos arquivos.

---

## 3. Reputação de Envio e Separação de Remetente
O backend ([mail.service.ts](file:///home/genildo/Área de trabalho/applin/apps/api/src/infrastructure/mail/mail.service.ts)) separa os remetentes baseando-se no tipo de e-mail enviado:
*   **E-mails Transacionais:** Enviados a partir de `MAIL_FROM` (Ex: `Applin <notificacoes@applin.com.br>`).
*   **E-mails de Marketing/Recovery:** Enviados a partir de `MAIL_FROM_MARKETING` (Ex: `Genildo da Applin <genildo@applin.com.br>`).

---

## 4. Estrutura Literal de Todos os E-mails

Abaixo está o conteúdo de cada e-mail disparado pelo sistema.

---

### E-mail Transacional 1: Entrega dos Arquivos (Pós-Pagamento)
*   **Gatilho:** Webhook do Mercado Pago aprova o pagamento (`APPROVED_CREDITED`).
*   **Modo de Layout:** `BRANDED_TRANSACTIONAL` (Institucional com Logo).
*   **Assunto:** `Seu currículo otimizado chegou! - Applin`

#### Versão HTML:
```html
<p style="margin-bottom: 16px;">Olá!</p>
<p style="color: #4a5568; margin-bottom: 20px;">
  Seu pagamento foi confirmado. Seus arquivos estão prontos:
</p>
<div style="margin: 24px 0; text-align: center;">
  <a href="${resumeDownloadUrl}" style="display: inline-block; padding: 12px 24px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 15px; margin: 4px;">
    Baixar Currículo PDF
  </a>
  <a href="${docxDownloadUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4a5568; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 15px; margin: 4px;">
    Baixar DOCX
  </a>
</div>
<p style="font-size: 13px; color: #718096; text-align: center; margin-bottom: 24px;">
  Os links expiram em 7 dias por segurança.
</p>

<!-- Bloco dinâmico da vaga, se informada -->
<div style="background-color: #f7fafc; border-radius: 6px; padding: 14px 16px; margin: 20px 0;">
  <p style="font-size: 13px; margin: 0 0 6px 0; font-weight: 600;">Vaga analisada:</p>
  <p style="font-size: 13px; color: #4a5568; font-style: italic; margin: 0; line-height: 1.5;">
    "${vaga}"
  </p>
</div>

<!-- Relatório ATS Opcional (Exibido se calculado) -->
<div style="background-color: #f7fafc; border: 1px solid #edf2f7; border-radius: 8px; padding: 20px; margin: 24px 0;">
  <p style="margin: 0 0 12px 0; font-size: 16px; font-weight: 600; color: #2d3748; border-bottom: 1px solid #edf2f7; padding-bottom: 8px;">
    Relatório de Compatibilidade ATS
  </p>
  <p style="margin: 0 0 16px 0;">
    <span style="font-size: 28px; font-weight: bold; color: ${scoreColor};">${score}%</span>
    <span style="font-size: 14px; color: #4a5568; margin-left: 8px;">Score de Alinhamento</span>
  </p>
  
  <!-- Lista de Pontos Fortes -->
  <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #2f855a;">Pontos Fortes:</p>
  <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #4a5568;">
    <li>...</li>
  </ul>
  
  <!-- Lista de Pontos de Atenção -->
  <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #c05621;">Pontos de Atenção:</p>
  <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #4a5568;">
    <li>...</li>
  </ul>

  <!-- Melhorias Implementadas -->
  <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #2b6cb0;">Melhorias Implementadas:</p>
  <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #4a5568;">
    <li><strong>Melhoria:</strong> Descrição...</li>
  </ul>
</div>

<p style="font-size: 14px; color: #718096; margin-top: 20px;">
  Se precisar de ajuda ou acionar sua garantia de 7 dias, basta responder a este e-mail.
</p>
```

#### Versão Texto Puro:
```text
Olá!

Seu pagamento foi confirmado. Seus arquivos estão prontos para download.

Baixar Currículo em PDF: {resumeDownloadUrl}
Baixar Versão DOCX: {docxDownloadUrl}

Score de Alinhamento ATS: {atsReport.alignmentScore}%

Pontos Fortes:
- [Item 1]
- [Item 2]

Pontos de Atenção:
- [Atenção 1]

Melhorias Implementadas:
- [Título]: [Descrição]

Recomendações:
- [Recomendação 1]

Equipe Applin
suporte@applin.com.br | applin.com.br
```

---

### E-mail Transacional 2: Pedido Criado (Aguardando Pagamento)
*   **Gatilho:** Usuário clica para gerar o checkout, mas fecha sem pagar imediatamente.
*   **Modo de Layout:** `BRANDED_TRANSACTIONAL` (Institucional com Logo).
*   **Assunto:** `Seu pedido foi criado — acesse aqui para baixar`

#### Versão HTML:
```html
<p style="font-weight: 600; margin-bottom: 16px;">Seu pedido foi criado</p>
<p style="color: #4a5568; margin-bottom: 24px;">
  Seu currículo otimizado está quase pronto. Após o pagamento, seus arquivos serão liberados automaticamente.
</p>
<div style="margin: 24px 0; text-align: center;">
  <a href="${paymentUrl}" style="display: inline-block; padding: 12px 24px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 15px; margin: 4px;">
    Ir para o pagamento
  </a>
</div>
<p style="text-align: center; margin-bottom: 20px;">
  <a href="${orderPageUrl}" style="color: #4a5568; text-decoration: underline; font-size: 14px;">Acessar página de download</a>
</p>
<p style="font-size: 13px; color: #718096; margin: 16px 0; padding: 12px 16px; background-color: #f7fafc; border-radius: 6px;">
  Pagamento processado pelo <strong>Mercado Pago</strong>.
</p>
<p style="font-size: 14px; color: #718096; margin-top: 20px;">
  Após pagar, volte à sua página de download — seus arquivos serão liberados automaticamente.
</p>
<p style="font-size: 13px; color: #a0aec0; margin-top: 12px;">
  Pedido: ${orderId}
</p>
```

#### Versão Texto Puro:
```text
Seu pedido foi criado.

Seu currículo otimizado está quase pronto. Após o pagamento, seus arquivos serão liberados automaticamente.

Ir para o pagamento: {paymentUrl}
Acessar página de download: {orderPageUrl}

Após pagar, volte à sua página de download — seus arquivos serão liberados automaticamente.

Pedido: {orderId}

Equipe Applin
suporte@applin.com.br | applin.com.br
```

---

### E-mail de Marketing: Captura de Lead (Modelo Grátis)
*   **Gatilho:** Usuário baixa um modelo estruturado de currículo gratuitamente deixando o e-mail.
*   **Modo de Layout:** `PERSONAL_PLAIN` (Texto Simples / Sem logo).
*   **Assunto:** `Aqui está o modelo que você pediu`

#### Versão HTML:
```html
<p>Olá!</p>
<p>Aqui está o modelo de currículo limpo e estruturado:</p>
<p><a href="${downloadUrl}" style="color: #1a0dab; text-decoration: underline;">Baixar Template (DOCX)</a></p>
<p style="margin-top: 20px; font-size: 14px; color: #4a5568;">
  O modelo já vem preenchido com dados fictícios de um candidato-exemplo (nome, cargo, experiências). Substitua pelas suas informações — mas atenção: só trocar os dados não garante nada. O texto também precisa conter as palavras-chave da vaga específica que você está mirando, senão o filtro automático pode descartar o currículo mesmo com a formatação correta.
</p>
<p style="margin-top: 24px;"><strong>Um dado sobre candidaturas:</strong></p>
<p>Empresas como Itaú, Magazine Luiza e Ambev usam sistemas ATS para triagem automática. Esses filtros comparam o texto do seu currículo com a descrição da vaga — e eliminam cerca de 75% dos candidatos antes que um recrutador veja.</p>
<p>O template que você baixou resolve a formatação. Mas o conteúdo precisa mudar para cada vaga. A Applin faz isso automaticamente: insere as palavras-chave certas no texto do seu currículo em menos de 2 minutos.</p>
<p><a href="${canvasUrl}" style="color: #1a0dab; text-decoration: underline;">Adaptar meu currículo para uma vaga →</a></p>

<p style="margin-top: 24px;">— Genildo<br><span style="color: #718096; font-size: 13px;">Applin | suporte@applin.com.br</span></p>
```

#### Versão Texto Puro:
```text
Olá!

Aqui está o modelo de currículo limpo e estruturado:
Baixar Template (DOCX): {downloadUrl}

O modelo já vem com dados fictícios de um candidato-exemplo. Substitua pelas suas informações — mas atenção: só trocar os dados não é suficiente. O texto precisa ter as palavras-chave da vaga que você está mirando.

Um dado sobre candidaturas:
Empresas como Itaú, Magazine Luiza e Ambev usam ATS para triagem automática. Cerca de 75% dos candidatos são eliminados antes que um recrutador veja.

O template resolve a formatação. Mas o conteúdo precisa mudar para cada vaga. A Applin faz isso automaticamente em menos de 2 minutos.

Adaptar meu currículo: {canvasUrl}

— Equipe Applin
suporte@applin.com.br | applin.com.br
```

---

## 5. Régua de Recuperação de Carrinho (Paywall / Não-Pagantes)

Todos estes e-mails utilizam o layout **`PERSONAL_PLAIN`** (Texto Simples, Assinatura Pessoal, CTA em Link Azul). Se houver dados da análise em cache, o e-mail exibe dinamicamente o bloco personalizado (`buildPersonalizedBlock`):

> **Bloco Personalizado HTML:**
> `Score ATS: X% — [Cargo]`
> `✓ Encontradas: palavra1, palavra2 (+X mais)` (Verde)
> `✗ Ausentes: palavra3, palavra4 (+X ausentes)` (Vermelho)

---

### E-mail 1: Curiosidade (Disparo: D+2 horas)
*   **Assunto:** `[Nome], a IA encontrou 3 ajustes no seu currículo`
*   **Foco:** Despertar curiosidade sobre quais palavras-chave específicas e melhorias foram sugeridas pela IA.

#### Versão HTML:
```html
<p>Oi [Nome],</p>
<p>Vi que você usou a Applin para adaptar seu currículo. A análise identificou ajustes que podem melhorar sua posição na triagem automática.</p>
[BLOCO_PERSONALIZADO_ATS]
<p>O PDF final, a versão DOCX editável e o relatório completo estão prontos para download.</p>
<p><a href="${checkoutUrl}" style="color: #1a0dab; text-decoration: underline;">Acessar meu currículo →</a></p>
<p>Se tiver dúvidas sobre o que foi alterado, responde aqui que explico.</p>

<p style="margin-top: 24px;">— Genildo<br><span style="color: #718096; font-size: 13px;">Applin | suporte@applin.com.br</span></p>
```

#### Versão Texto Puro:
```text
Oi [Nome],

Vi que você usou a Applin para adaptar seu currículo. A análise identificou ajustes que podem melhorar sua posição na triagem automática.

Score ATS: X% — [Cargo]
✓ Encontradas: ...
✗ Ausentes: ...

O PDF final, a versão DOCX editável e o relatório completo estão prontos para download.

Acessar: {checkoutUrl}

Se tiver dúvidas sobre o que foi alterado, responde aqui que explico.

— Genildo
Applin | suporte@applin.com.br
```

---

### E-mail 2: Educação (Disparo: D+24 horas)
*   **Assunto:** `[Nome], como os filtros automáticos analisam seu currículo`
*   **Foco:** Educacional. Explicar a dor técnica do funil de recrutamento (ATS eliminando 75% dos candidatos). Não exibe dados numéricos da vaga para parecer menos robotizado.

#### Versão HTML:
```html
<p>Oi [Nome],</p>
<p>Quando você se candidata em uma empresa média ou grande, seu currículo passa por um filtro chamado ATS antes de qualquer humano ver. O ATS compara o texto do seu currículo com a descrição da vaga — palavra por palavra.</p>
<p>Se as palavras-chave não batem, o currículo é descartado automaticamente. Não importa se você tem a experiência certa. Cerca de 75% dos candidatos são eliminados nessa etapa.</p>
<p>A versão que geramos já inclui os termos que o sistema espera encontrar. Se quiser ver exatamente o que mudou:</p>
<p><a href="${checkoutUrl}" style="color: #1a0dab; text-decoration: underline;">Ver o que a IA ajustou →</a></p>

<p style="margin-top: 24px;">— Genildo<br><span style="color: #718096; font-size: 13px;">Applin | suporte@applin.com.br</span></p>
```

---

### E-mail 3: Prova Numérica (Disparo: D+48 horas)
*   **Assunto:** `[Nome], seu score de compatibilidade ficou pronto`
*   **Foco:** Reforçar a autoridade da análise exibindo o score exato gerado pela análise ATS.

#### Versão HTML:
```html
<p>Oi [Nome],</p>
<p>A IA calculou a compatibilidade entre o seu currículo e a vaga que você informou. O resultado mapeia exatamente onde você está forte e o que está puxando seu score pra baixo.</p>
[BLOCO_PERSONALIZADO_ATS]
<p>O relatório completo detalha quais termos foram inseridos, quais seções foram reescritas e como ficou o posicionamento final.</p>
<p><a href="${checkoutUrl}" style="color: #1a0dab; text-decoration: underline;">Ver meu relatório completo →</a></p>
<p>Boa sorte na candidatura.</p>

<p style="margin-top: 24px;">— Genildo<br><span style="color: #718096; font-size: 13px;">Applin | suporte@applin.com.br</span></p>
```

---

### E-mail 4: Lembrete de Timing (Disparo: D+72 horas)
*   **Assunto:** `[Nome], seu currículo editado está salvo aqui`
*   **Foco:** Urgência e gatilho de velocidade (envio nas primeiras 48 horas da publicação da vaga).

#### Versão HTML:
```html
<p>Oi [Nome],</p>
<p>Seu currículo adaptado continua salvo. O score ficou em <strong>[Score]%</strong>.</p>
<p>Uma coisa que observamos: candidatos que enviam o currículo otimizado nas primeiras 48h após a publicação da vaga têm mais visibilidade — simplesmente porque a maioria demora mais.</p>
<p>Se a vaga ainda está aberta, vale acessar:</p>
<p><a href="${checkoutUrl}" style="color: #1a0dab; text-decoration: underline;">Baixar meus arquivos →</a></p>

<p style="margin-top: 24px;">— Genildo<br><span style="color: #718096; font-size: 13px;">Applin | suporte@applin.com.br</span></p>
```

---

### E-mail 5: Expiração (Disparo: D+120 horas - 5 dias)
*   **Assunto:** `[Nome], lembrete sobre seu currículo`
*   **Foco:** Último aviso. Gatilho de perda e exclusão temporária de arquivos (os arquivos realmente expiram). Desapego comercial no fechamento.

#### Versão HTML:
```html
<p>Oi [Nome],</p>
<p>Passando só para avisar: sua versão otimizada expira amanhã. Depois disso, o link deixa de funcionar e os arquivos são removidos.</p>
[BLOCO_PERSONALIZADO_ATS]
<p>Se decidir acessar, tudo está aqui:</p>
<p><a href="${checkoutUrl}" style="color: #1a0dab; text-decoration: underline;">Acessar antes que expire →</a></p>
<p>Se não faz sentido agora, sem problema. Desejo sucesso na sua candidatura de qualquer forma.</p>

<p style="margin-top: 24px;">— Genildo<br><span style="color: #718096; font-size: 13px;">Applin | suporte@applin.com.br</span></p>
```

---

## 6. Régua de Pós-Venda (Clientes Pagantes)

Objetivo principal: Mapeamento de sucesso do cliente, coleta de feedbacks e atração para recompra com calibragem para novas oportunidades de emprego.

---

### E-mail Pós-Venda 1: Validação de Uso (Disparo: D+3 dias)
*   **Assunto:** `você já usou seu currículo em alguma vaga?`
*   **Foco:** Interação genuína. Apenas dois links simples para coletar engajamento imediato.

#### Versão HTML:
```html
<p>Oi [Nome],</p>
<p>Seu currículo otimizado está liberado. Queria saber: você já conseguiu usar em alguma candidatura?</p>
<p>
  <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=yes" style="color: #1a0dab; text-decoration: underline; margin-right: 16px;">Sim, já usei</a>
  <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=no" style="color: #1a0dab; text-decoration: underline;">Ainda não</a>
</p>
<p style="font-size: 13px; color: #718096;">Só curiosidade — não vou te vender nada aqui.</p>

<p style="margin-top: 24px;">— Genildo<br><span style="color: #718096; font-size: 13px;">Applin | suporte@applin.com.br</span></p>
```

---

### E-mail Pós-Venda 2: Avaliação de Qualidade (Disparo: D+7 dias)
*   **Assunto:** `como foi a experiência com o currículo?`
*   **Foco:** Medição de satisfação (NPS interno). Coleta feedback em 1 clique.

#### Versão HTML:
```html
<p>Oi [Nome],</p>
<p>Quero entender se o currículo gerado ficou bom mesmo. Comparando com o original, como você classificaria?</p>
<p>
  <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=much_better" style="color: #1a0dab; text-decoration: underline;">Muito melhor</a> · 
  <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=somewhat_better" style="color: #1a0dab; text-decoration: underline;">Um pouco melhor</a> · 
  <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=equal" style="color: #1a0dab; text-decoration: underline;">Igual</a> · 
  <a href="${baseFrontUrl}/feedback?id=${campaignId}&amp;answer=worse" style="color: #1a0dab; text-decoration: underline;">Pior</a>
</p>
<p style="font-size: 13px; color: #718096;">1 clique, leva 2 segundos. Uso pra melhorar o sistema.</p>

<p style="margin-top: 24px;">— Genildo<br><span style="color: #718096; font-size: 13px;">Applin | suporte@applin.com.br</span></p>
```

---

### E-mail Pós-Venda 3: Solicitação de Depoimento (Disparo: D+10 dias)
*   **Assunto:** `posso compartilhar sua experiência?`
*   **Foco:** Coleta de prova social de clientes satisfeitos.

#### Versão HTML:
```html
<p>Oi [Nome],</p>
<p>Vi que o resultado ficou bom. Fico feliz que funcionou.</p>
<p>Tenho um pedido: <strong>toparia escrever 2–3 frases sobre como foi?</strong> Pode ser anônimo se preferir.</p>
<p><a href="${baseFrontUrl}/feedback?id=${campaignId}&type=testimonial" style="color: #1a0dab; text-decoration: underline;">Deixar meu feedback →</a></p>

<p style="margin-top: 24px;">— Genildo<br><span style="color: #718096; font-size: 13px;">Applin | suporte@applin.com.br</span></p>
```

---

### E-mail Pós-Venda 4: Retenção e Alerta Técnico (Disparo: D+21 dias)
*   **Assunto:** `precisa de outra versão do currículo?`
*   **Foco:** Venda recorrente baseada em argumento técnico lógico (um currículo 90% para um cargo X pode ter score 45% para cargo Y, pois palavras chaves no ATS mudam de acordo com a vaga).

#### Versão HTML:
```html
<p>Oi [Nome],</p>
<p>O currículo que você gerou foi calibrado especificamente para aquela vaga — palavras-chave, ordem das experiências, posicionamento.</p>
<p>Um detalhe importante: um currículo com score 85% para "Analista de Marketing" pode ter 45% para "Growth Hacker" na mesma empresa. O ATS analisa termos específicos de cada posição.</p>
<p>Se encontrou outra oportunidade, leva menos de 2 minutos para gerar uma nova versão:</p>
<p><a href="${baseFrontUrl}/canvas" style="color: #1a0dab; text-decoration: underline;">Otimizar para nova vaga →</a></p>

<p style="margin-top: 24px;">— Genildo<br><span style="color: #718096; font-size: 13px;">Applin | suporte@applin.com.br</span></p>
```

---

### E-mail Pós-Venda 5: Reativação Emocional (Disparo: D+45 dias)
*   **Assunto:** `posso ajudar com a próxima vaga?`
*   **Foco:** Resiliência e empatia sobre o tempo de busca de emprego.

#### Versão HTML:
```html
<p>Oi [Nome],</p>
<p>Busca de emprego é um processo longo. Se você ainda não fechou uma posição, saiba que a média no Brasil é de 30+ candidaturas antes de uma contratação. É normal.</p>
<p>Uma vantagem que você tem: as vagas novas pedem habilidades ligeiramente diferentes das de 30 dias atrás. Um currículo atualizado para a vaga certa se destaca justamente porque a maioria dos candidatos envia o mesmo PDF genérico.</p>
<p>Quando encontrar a próxima oportunidade:</p>
<p><a href="${baseFrontUrl}/canvas" style="color: #1a0dab; text-decoration: underline;">Adaptar para nova vaga →</a></p>

<p style="margin-top: 24px;">— Genildo<br><span style="color: #718096; font-size: 13px;">Applin | suporte@applin.com.br</span></p>
```
