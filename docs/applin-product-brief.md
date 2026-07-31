# Applin — Product Brief

Documento de referência para agentes, parceiros e distribuição. Descreve o que o Applin é, como funciona, para quem serve e como está presente no mercado.

---

## O que é o Applin

O **Applin** é uma plataforma Micro-SaaS de otimização de currículos com Inteligência Artificial. Ela adapta o currículo de um candidato para uma vaga específica, alinhando o conteúdo às palavras-chave e ao formato exigido pelos sistemas de triagem automática (ATS — Applicant Tracking System) usados pela maioria das empresas no Brasil e no mundo.

O Applin não inventa experiências. Ele reorganiza, prioriza e reformula o que o candidato já tem — usando a linguagem que o recrutador e o robô de triagem esperam ver.

---

## O Problema que Resolve

A maioria dos currículos é descartada antes de chegar a um recrutador humano. Sistemas como Gupy, Kenoby, LinkedIn e SuccessFactors usam algoritmos para filtrar candidatos por palavras-chave, aderência semântica e formatação limpa.

Os três erros mais comuns:

1. **Currículo genérico** — o mesmo arquivo enviado para todas as vagas, sem personalização.
2. **Palavras-chave ausentes** — o candidato tem a experiência, mas não usa os termos exatos que a vaga pede.
3. **Formatação que quebra o parser** — tabelas, colunas, imagens e layouts do Canva impedem a leitura correta pelo ATS.

O Applin resolve os três automaticamente em menos de 3 minutos.

---

## Como Funciona

1. O usuário acessa [applin.com.br/canvas](https://applin.com.br/canvas) — sem cadastro, sem senha.
2. Informa o e-mail, envia o currículo (PDF ou DOCX) e cola a descrição da vaga desejada.
3. A IA (Google Gemini) analisa a vaga, extrai palavras-chave e adapta o currículo em tempo real.
4. O usuário vê na tela a prévia visual do currículo otimizado e o Score ATS de compatibilidade — **de graça**.
5. Se gostar, paga uma taxa única para receber o PDF e o DOCX no e-mail.

**Sem assinatura. Sem recorrência. Pague só se quiser baixar.**

---

## Modelo de Negócios

| Item | Detalhe |
|------|---------|
| Modelo | Transacional (pay-per-use) |
| Preço Brasil | R$ 19,00 por currículo desbloqueado (configurável via `BILLING_MICRO_SAAS_PRICE`) |
| Preço Internacional | Configurável via `STRIPE_MICRO_SAAS_PRICE_USD` (exibido dinamicamente) |
| O que está incluso | PDF ATS-safe + DOCX editável + Relatório completo de compatibilidade |
| Entrega | Automática por e-mail (Amazon SES) em segundos após o pagamento |
| Pagamento Brasil | Pix ou Cartão de Crédito via **Mercado Pago** |
| Pagamento Internacional | Cartão de Crédito via **Stripe** |
| Garantia | Reembolso integral em 7 dias, sem perguntas |
| Teste | 100% gratuito — análise e preview sem cartão |

---

## Gateways de Pagamento

O Applin detecta automaticamente a região do usuário pela timezone do navegador e pelo idioma configurado, escolhendo o gateway ideal sem intervenção manual.

### Brasil — Mercado Pago
- Ativado para usuários com timezone brasileira (ex: `America/Sao_Paulo`) ou com idioma `pt-BR`.
- Aceita **Pix** e **Cartão de Crédito**.
- O webhook do Mercado Pago valida a assinatura da transação e dispara automaticamente a geração e entrega do currículo.
- Preço exibido em **R$ (BRL)**.

### Internacional — Stripe
- Ativado para todos os demais usuários fora do Brasil.
- Aceita **Cartão de Crédito** (Visa, Mastercard, Amex e demais bandeiras suportadas pelo Stripe).
- Webhook do Stripe (`/billing/stripe-webhook`) valida a assinatura e dispara o mesmo fluxo de entrega automática.
- Preço exibido em **USD** para inglês e **USD** com formatação localizada para espanhol.
- Checkouts internacionais do Stripe usam USD e o valor configurado em `STRIPE_MICRO_SAAS_PRICE_USD`.

A lógica de detecção está no hook `useBillingRegion` no frontend. A seleção do provider no backend ocorre via campo `billingRegion` enviado no payload de checkout: `BR` → Mercado Pago, `US` → Stripe.

---

## Internacionalização (i18n)

O Applin possui suporte completo a três idiomas, gerenciado pela biblioteca **i18next** com Next.js App Router.

| Idioma | Código | Mercado principal |
|--------|--------|-------------------|
| Português (Brasil) | `pt` | Brasil |
| Inglês (EUA) | `en` | EUA, UK, Canada, Europa |
| Espanhol | `es` | América Latina (exceto Brasil) |

O que é traduzido:
- Todo o conteúdo da interface (headers, CTAs, formulários, mensagens de erro, toasts).
- Seções das landing pages (hero, FAQ, depoimentos, como funciona, preços).
- E-mails transacionais (confirmação de pagamento, entrega de arquivos, recuperação de paywall).
- Formatação de moeda e data conforme o locale do usuário.

A detecção de idioma é automática pelo navegador. O usuário também pode selecionar o idioma do currículo gerado diretamente no canvas (português, inglês ou espanhol), independente do idioma da interface.

---

## Tecnologia

- **IA:** Google Gemini — extração semântica de palavras-chave, reescrita contextual e scoring de compatibilidade.
- **Renderização PDF:** Gotenberg (Puppeteer) — gera PDFs com estrutura semântica limpa, texto selecionável, sem colunas ou imagens que quebram parsers de ATS.
- **Armazenamento:** Amazon S3 (bucket privado, links com validade de 7 dias) + DynamoDB.
- **E-mail:** Amazon SES.
- **Frontend:** Next.js (App Router) com TypeScript e Tailwind CSS.
- **Backend:** NestJS, TypeScript.
- **Pagamento Brasil:** Mercado Pago (Pix + Cartão).
- **Pagamento Internacional:** Stripe (Cartão).

---

## Para Quem é

O Applin atende qualquer candidato que esteja buscando emprego, mas tem mensagens específicas para:

| Perfil | Dor principal |
|--------|--------------|
| Candidatos a estágio e trainee | Sem experiência formal, não sabe o que destacar |
| Primeiro emprego | Nunca trabalhou, só tem projetos e cursos |
| Desenvolvedor júnior | Stack certa, mas currículo não passa no ATS técnico |
| Profissional em transição de carreira | Histórico antigo, vocabulário errado para a nova área |
| Candidatos a vagas na Gupy/Kenoby | Score baixo, reprovação automática sem saber o motivo |
| Profissional que quer vaga internacional | Precisa de currículo em inglês no padrão EUA/UK |

---

## Presença no Mercado Brasileiro

O Applin opera focado no mercado brasileiro de emprego, que movimenta milhões de candidaturas por mês nas principais plataformas:

- **Gupy** — maior ATS do Brasil, usado por Ambev, Grupo Boticário, Vivo, Itaú e centenas de médias empresas.
- **Kenoby** — amplamente usado por empresas de médio porte e agências de RH.
- **LinkedIn** — rede profissional com sistema de triagem próprio e "Candidatura Simplificada".
- **InfoJobs, Catho, Vagas.com, Sólides, Indeed** — plataformas com parsers de currículo automáticos.

O Applin gera currículos com formato ATS-safe para todas essas plataformas: texto linear, sem tabelas, sem imagens, com hierarquia semântica correta. O pagamento é feito via **Mercado Pago** (Pix ou Cartão), o meio mais familiar para o público brasileiro.

---

## Presença no Mercado Internacional

O Applin oferece geração de currículo em inglês no padrão internacional (EUA, UK, Canada, Europa):

- Remove campos que violam leis de compliance e anti-discriminação internacionais (foto, idade, estado civil, gênero).
- Adapta títulos de cargo e realizações para o vocabulário corporativo nativo (action verbs).
- Formata o conteúdo para os padrões de recrutamento americano e europeu.
- Compatível com ATS internacionais como Workday, Greenhouse, Lever e iCIMS.
- Interface e e-mails disponíveis em inglês e espanhol via i18n.
- Pagamento processado via **Stripe** em USD, com suporte a todas as principais bandeiras internacionais.

---

## Estratégia de Conversão nas Páginas

O Applin usa um funil de conversão de três etapas projetado para eliminar fricção e construir confiança progressivamente.

### Etapa 1 — Landing Page (Aquisição)

Cada canal de tráfego tem uma landing page dedicada com copy específica para o público daquele canal (Instagram, Google, LinkedIn, etc.). Todas seguem o mesmo princípio: **remover objeções antes do clique**.

Elementos presentes em todas as LPs:
- **Badge de contexto** — ancora o visitante ao canal de origem ("Viu no Instagram?", "Viu essa vaga no LinkedIn?").
- **Headline de dor** — fala diretamente do problema antes de apresentar a solução.
- **Bullets de valor** — três benefícios concretos e verificáveis, sem hipérbole.
- **Trust line** — deixa explícito que o teste é gratuito e que o pagamento só ocorre no download.
- **Prova social** — depoimentos reais com foto, nome e LinkedIn verificável.
- **FAQ inline** — responde as objeções mais comuns (é grátis? inventa dados? tem reembolso?) antes que o usuário precise perguntar.
- **CTA único** — um único botão de ação por fold, sem links de saída ou distrações (header anti-fuga: logo funciona como reload, não como link externo).
- **Propagação de UTM** — os parâmetros UTM da URL da LP são automaticamente propagados para o canvas, mantendo a atribuição de conversão intacta.

### Etapa 2 — Canvas (Ativação e Paywall)

O `/canvas` é onde ocorre o maior trabalho de conversão. O usuário já está dentro do produto.

- **Zero cadastro** — só e-mail. Sem senha, sem conta, sem confirmação.
- **Resultado antes do pagamento** — o usuário vê a prévia do currículo otimizado e o Score ATS completo antes de qualquer cobrança. Ver o resultado concreto é o principal driver de conversão.
- **Paywall seletivo** — apenas os detalhes avançados do relatório (palavras-chave ausentes, sugestões por seção, pontos fortes e fracos) são bloqueados. O score e a prévia visual ficam visíveis, criando curiosidade sem frustrar.
- **Preço contextualizado** — o valor exibido no botão de download usa o preço riscado (valor cheio) ao lado do preço real, reforçando percepção de desconto. O gateway (Mercado Pago ou Stripe) é selecionado automaticamente pela região do usuário.
- **Edição antes do download** — o usuário pode revisar e editar os dados extraídos pela IA antes de finalizar, aumentando confiança e reduzindo arrependimento pós-compra.
- **Seleção de modelo e idioma** — o usuário escolhe o template visual e o idioma do currículo gerado (PT, EN, ES) antes de pagar.

### Etapa 3 — Recuperação e Pós-Venda (Régua de E-mails)

Todo o fluxo de e-mail é gerenciado pelo módulo `EmailCampaignsService` (NestJS) com agendamento persistido no DynamoDB e envio via **Amazon SES**. Existem dois funis independentes.

#### Funil de Recuperação de Paywall (usuário gerou mas não comprou)

Ativado automaticamente quando o currículo é gerado e o usuário não finaliza a compra. Composto por **5 e-mails sequenciais**:

| E-mail | Disparo padrão | Tipo | Ângulo |
|--------|---------------|------|--------|
| 1 | 2 horas após geração | `paywall_recovery_1` | Exibe o score ATS real e as 3 palavras-chave ausentes identificadas — prova concreta do diagnóstico |
| 2 | 24 horas | `paywall_recovery_2` | Autoridade e prova social — histórias de candidatos que foram chamados para entrevista |
| 3 | 48 horas | `paywall_recovery_3` | Objeção de preço — reforça o valor de R$ 19,00 frente ao custo de perder a vaga |
| 4 | 72 horas | `paywall_recovery_4` | Urgência leve — a vaga pode fechar |
| 5 | 6 dias | `paywall_recovery_5` | Último follow-up antes de encerrar a régua |

Cada e-mail contém um link personalizado que restaura a sessão do usuário diretamente no canvas (via `resumeId` + `publicEditToken`), sem precisar reenviar o currículo. Os e-mails são enriquecidos com dados reais do currículo gerado pelo `RecoveryEmailEnricher`.

**Cancelamento automático:** se o usuário pagar antes de receber todos os e-mails (`payment_approved`) ou gerar um novo currículo (`new_resume_generated`), toda a régua ativa é cancelada imediatamente.

#### Funil Pós-Venda (cliente que comprou)

Ativado após pagamento confirmado. Composto por **5 e-mails** em um ciclo de retenção e expansão:

| E-mail | Disparo padrão | Tipo | Objetivo |
|--------|---------------|------|----------|
| 1 | 2 horas após compra | `paid_customer_usage_check` | Verificar se recebeu os arquivos e confirmar entrega |
| 2 | 5 dias | `paid_customer_feedback` | Coleta de feedback qualitativo (melhorou? foi chamado?) |
| 3 | 10 dias | `paid_customer_repurchase_soft` | Sugestão de gerar nova versão para a próxima candidatura |
| 4 | 14 dias | `paid_customer_testimonial_request` | Solicitação de depoimento (só disparado se o feedback não foi negativo) |
| 5 | 30 dias | `paid_customer_reactivation` | Reativação para candidatos que sumiram após a compra |

#### Infraestrutura de E-mail

- **Provedor:** Amazon SES com suporte a HTML + texto simples (fallback).
- **Logo inline:** logotipo do Applin embutido como Base64 (`cid:logo-full`) para evitar bloqueio de imagens externas.
- **Remetentes separados:** e-mails transacionais (`MAIL_FROM`) e de marketing/recuperação (`MAIL_FROM_MARKETING`) usam endereços distintos para proteger a reputação do domínio transacional.
- **Unsubscribe RFC 8058:** todos os e-mails de marketing incluem o header `List-Unsubscribe` com One-Click via token HMAC-SHA256. O usuário pode cancelar pelo provedor de e-mail sem interagir com nenhum formulário.
- **Supressão automática:** antes de cada envio, o sistema consulta a lista de supressão do SES. E-mails marcados como spam ou com hard bounce são pulados e a campanha é cancelada com razão `unsubscribed`.
- **Proteção contra race condition:** o processamento usa lock distribuído por DynamoDB (campo `lockToken` + `lockExpiresAt`) para garantir que cada e-mail seja enviado exatamente uma vez mesmo com múltiplas instâncias rodando.
- **Idioma dinâmico:** todos os templates (entrega, pedido criado, lead capture, recovery) são renderizados em PT, EN ou ES conforme o idioma detectado na sessão do usuário.

### Isca Digital (PLG — Product-Led Growth)

Página: [applin.com.br/lp/template-gratis](https://applin.com.br/lp/template-gratis)

O usuário informa apenas o e-mail e recebe gratuitamente um template Word ATS-safe diretamente na caixa de entrada. O fluxo completo:

1. Usuário preenche o e-mail na LP `/lp/template-gratis`.
2. A API (`POST /leads/capture`) registra o lead e dispara o e-mail `marketing_lead_capture` via Amazon SES com uma **Presigned URL** do S3 válida por 7 dias apontando para o arquivo `.docx`.
3. O e-mail já contém um botão CTA com UTMs embarcadas apontando para o `/canvas`, iniciando o funil principal.
4. O usuário é redirecionado para `/lp/template-gratis-obrigado` com upsell imediato para o otimizador completo com IA.

**Proteções anti-abuso:**
- Throttling: 3 requisições por hora por IP.
- Idempotência: o mesmo e-mail não pode capturar o template mais de uma vez em 24h (retorna 429).

---

## Canais de Distribuição

### Orgânico (SEO)

- [applin.com.br](https://applin.com.br)
- [applin.com.br/curriculo-com-ia](https://applin.com.br/curriculo-com-ia)
- [applin.com.br/curriculo-ats-gupy](https://applin.com.br/curriculo-ats-gupy)
- [applin.com.br/curriculo-programador-junior](https://applin.com.br/curriculo-programador-junior)
- [applin.com.br/curriculo-para-estagio](https://applin.com.br/curriculo-para-estagio)
- [applin.com.br/curriculo-em-ingles](https://applin.com.br/curriculo-em-ingles)
- [applin.com.br/curriculo-primeiro-emprego](https://applin.com.br/curriculo-primeiro-emprego)
- [applin.com.br/curriculo-transicao-de-carreira](https://applin.com.br/curriculo-transicao-de-carreira)
- [applin.com.br/lp/template-gratis](https://applin.com.br/lp/template-gratis)

SEO tecnico:

- dominio canonico publico: `https://applin.com.br`;
- sem `https://app.applin.com.br` em canonical, Open Graph, Twitter, JSON-LD, sitemap ou robots;
- home e `/curriculo-com-ia` sao paginas distintas, sem redirect entre elas;
- sitemap contem apenas paginas publicas, canonicas e indexaveis;
- rotas operacionais e LPs de campanha usam `noindex, follow`;
- dados estruturados nao usam avaliacoes ficticias e ofertas usam preco real das constantes de billing.

### Tráfego Pago e Redes Sociais

- [applin.com.br/lp/instagram](https://applin.com.br/lp/instagram)
- [applin.com.br/lp/facebook](https://applin.com.br/lp/facebook)
- [applin.com.br/lp/google](https://applin.com.br/lp/google)
- [applin.com.br/lp/linkedin](https://applin.com.br/lp/linkedin)
- [applin.com.br/lp/whatsapp](https://applin.com.br/lp/whatsapp)
- [applin.com.br/lp/reddit](https://applin.com.br/lp/reddit)
- [applin.com.br/lp/gupy](https://applin.com.br/lp/gupy)
- [applin.com.br/lp/estagio](https://applin.com.br/lp/estagio)
- [applin.com.br/lp/junior](https://applin.com.br/lp/junior)
- [applin.com.br/lp/transicao](https://applin.com.br/lp/transicao)
- [applin.com.br/lp/ingles](https://applin.com.br/lp/ingles)
- [applin.com.br/lp/tech](https://applin.com.br/lp/tech)
- [applin.com.br/lp/template-gratis-obrigado](https://applin.com.br/lp/template-gratis-obrigado)

---

## Páginas Principais

| Página | Link |
|--------|------|
| Home | [applin.com.br](https://applin.com.br) |
| Editor (Canvas) | [applin.com.br/canvas](https://applin.com.br/canvas) |
| Modelos de currículo | [applin.com.br/modelos](https://applin.com.br/modelos) |
| Preços | [applin.com.br/precos](https://applin.com.br/precos) |
| Central de Ajuda | [applin.com.br/ajuda](https://applin.com.br/ajuda) |
| Termos de Uso | [applin.com.br/termos](https://applin.com.br/termos) |
| Privacidade | [applin.com.br/privacidade](https://applin.com.br/privacidade) |
| Reembolso | [applin.com.br/reembolso](https://applin.com.br/reembolso) |

---

## Redes Sociais

- [LinkedIn](https://www.linkedin.com/company/applin-ia)
- [Instagram](https://www.instagram.com/applin.ia/)
- [TikTok](https://www.tiktok.com/@applin.ia)
- [YouTube](https://www.youtube.com/@applin_ia)
- [Facebook](https://www.facebook.com/applin.ia/)

---

## Contato e Suporte

- **WhatsApp:** [wa.me/558796561296](https://wa.me/558796561296)
- **E-mail:** suporte@applin.com.br

---

## Diferenciais em Resumo

- **Zero fricção de entrada** — sem cadastro, sem login, sem senha.
- **Transparência antes do pagamento** — o usuário vê o resultado completo antes de decidir pagar.
- **Pagamento localizado** — Mercado Pago (Pix + Cartão) para o Brasil, Stripe (Cartão) para o mundo.
- **Multilíngue** — interface e currículo gerado em português, inglês e espanhol.
- **Entrega instantânea** — PDF e DOCX no e-mail em segundos.
- **ATS-safe por design** — formatação pensada para passar nos parsers da Gupy, Kenoby, LinkedIn e sistemas internacionais.
- **IA que não inventa** — só reorganiza e reformula o que o candidato já tem.
- **Garantia real** — 7 dias de reembolso integral sem burocracia.
