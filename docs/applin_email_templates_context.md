# Contexto e Estrutura dos E-mails da Applin

Este documento serve como especificação e guia de contexto para auditoria e revisão de copywriting dos fluxos de e-mail da **Applin**. Ele descreve o modelo de negócio, as regras técnicas de entrega, a reputação de envio e o conteúdo literal (HTML e Texto Puro) de todos os e-mails integrados no produto.

---

## 1. Contexto do Projeto Applin

### O que é a Applin?
A **Applin** é uma ferramenta de otimização de currículos para sistemas de triagem automática (**ATS - Applicant Tracking Systems**) usada por grandes empresas (ex: Itaú, Ambev, Magazine Luiza). A plataforma ajusta o texto do currículo do candidato em menos de 2 minutos para incluir as palavras-chave necessárias da vaga alvo, sem mentiras ou fraudes de formatação, aumentando as chances de passar no filtro inicial do recrutador.

### Modelo de Negócios (Micro-SaaS Transacional por Uso)
1. **Atração e Geração Gratuita (`/canvas`):** O usuário acessa a plataforma, insere seu e-mail, envia seu currículo original (PDF, DOCX ou texto) e cola a descrição da vaga de interesse. A IA processa a otimização em tempo real e apresenta um score de alinhamento ATS básico e uma prévia visual do currículo.
2. **Paywall de Desbloqueio (R$ 19,00):** Detalhes da análise (palavras-chave ausentes, sugestões de melhoria em seções) são exibidos borrados sob um paywall. O usuário realiza um pagamento único configurável via `BILLING_MICRO_SAAS_PRICE` (valor atual R$ 19,00, Mercado Pago — Pix ou Cartão).
3. **Entrega Automatizada:** O webhook do Mercado Pago notifica o backend, que gera em segundos o PDF finalizado e o arquivo DOCX editável. Os arquivos são salvos na AWS S3 e enviados como links temporários (7 dias de expiração) direto no e-mail do usuário via **Amazon SES**.

### Arquitetura de Shadow Profiles (Contas Sem Senha)
Para remover a fricção de registro (cadastro, verificação de senha), a Applin cria perfis anônimos baseados no e-mail higienizado do usuário, usando a chave `anon_{email_sanitizado}` no banco de dados. Um token público temporário de edição (`publicEditToken`) é enviado via parâmetro de URL (`&token=...`) permitindo que o navegador do usuário edite o currículo até que a compra seja feita.

---

## 2. Estratégia de Entregabilidade dos E-mails

O sistema de e-mails da Applin utiliza o layout `BRANDED_TRANSACTIONAL` para e-mails institucionais formais:
*   **Aparência:** E-mail de marca formal e institucional.
*   **Elementos:** Logotipo discreto no topo (`cid:logo-full`), container com borda fina estilizada e botões de chamada para ação estruturados.
*   **Propósito:** Utilizado para comunicação direta relacionada a transações e ações diretas do usuário (como geração de currículo, pagamento ou segurança).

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
