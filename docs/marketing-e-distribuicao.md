# Documentação do Sistema: Marketing e Distribuição — Applin

## O que é o Applin?
O **Applin** é uma plataforma Micro-SaaS transacional de otimização de currículos para sistemas de recrutamento automatizados (ATS). A plataforma permite que os candidatos adaptem seus perfis profissionais a vagas de emprego específicas em tempo real, utilizando Inteligência Artificial (Google Gemini) para injetar competências e formatar o currículo sem adulterar ou inventar dados factuais.

## Modelo de Negócios (Single-Checkout Transacional)
O Applin opera em um modelo transacional puro por uso (**single-checkout**), reduzindo fricção ao máximo e evitando planos de assinatura ou mensalidades recorrentes:
1.  **Geração e Preview Gratuitos:** O usuário acessa a plataforma em `/canvas`, informa seu e-mail, envia seu currículo (via arquivo PDF/DOCX ou texto) e a descrição da vaga desejada. A IA otimiza o currículo em tempo real e exibe uma prévia visual interativa (Template Harvard) junto com um score básico de compatibilidade ATS.
2.  **Paywall de Desbloqueio (R$ 19,00):** Detalhes da análise (palavras-chave ausentes, sugestões de melhoria em seções) são exibidos borrados sob um paywall. O usuário realiza um pagamento único configurável via `BILLING_MICRO_SAAS_PRICE` (valor atual R$ 19,00 no Brasil, via Mercado Pago — Pix ou Cartão) ou `STRIPE_MICRO_SAAS_PRICE_USD` (Internacional, via Stripe — Cartão). O gateway é selecionado automaticamente pelo hook `useBillingRegion` no frontend.
3.  **Entrega Automatizada e Régua:** O webhook do Mercado Pago (ou Stripe) valida a assinatura da transação, renderiza o PDF (via Gotenberg), compila o DOCX e faz o upload para um bucket privado S3 (com validade de link assinado por 7 dias), entregando os links ao e-mail do usuário via **Amazon SES**. Caso o usuário não conclua a compra, ele entra em uma régua de e-mails de recuperação de paywall (5 e-mails automatizados).

---

## Sumário
- [Documentação de Landing Pages e Copywriting (Micro-SaaS)](#documentação-de-landing-pages-e-copywriting-micro-saas)
- [Estratégia de SEO Técnico](#estratégia-de-seo-técnico)
- [Guia de Rastreamento & Analytics — GA4 & PostHog](#guia-de-rastreamento--analytics--ga4--posthog)
- [Guia Prático: Como usar parâmetros UTM nos seus links](#guia-prático-como-usar-parâmetros-utm-nos-seus-links)
- [Arquitetura e Fluxo de Email Marketing — Applin](#arquitetura-e-fluxo-de-email-marketing--applin)

---

## Marketing e Growth

Documentação de Landing Pages e Copywriting (Micro-SaaS)

## Documentação de Landing Pages e Copywriting (Micro-SaaS)

Este documento é o **repositório central de copywriting e estruturação** de todas as páginas de conversão (Landing Pages) do Applin Micro-SaaS. Ele dita as regras de como cada página aborda um público diferente para maximizar a conversão.

---

### 1. Arquitetura de Roteamento (Next.js App Router)

A arquitetura do Applin utiliza duas abordagens de roteamento para as Landing Pages para balancear flexibilidade de marketing e SEO (Search Engine Optimization):

#### A. Rotas Estáticas de Aquisição de Tráfego (`/lp/*`)
Páginas individuais criadas fisicamente na pasta `apps/front/src/app/lp/` (uma subpasta por variante). Cada arquivo `page.tsx` importa o componente `LpPageClient` passando a prop `variant` correspondente, que lê o copywriting do dicionário centralizado `landingPages.ts`.

*   **Vantagem:** Permite segmentar visitantes de diferentes canais de marketing e anúncios (tráfego pago) exibindo mensagens customizadas. As rotas são pré-renderizáveis (SSG no Next.js).
*   **Cabeçalho utilizado:** `RootHeader.tsx` via `LpPageClient`, com navegação focada em âncoras internas e CTA dinâmico propagando UTMs.
*   **URLs e Variantes ativas na pasta `lp/`:**
    -   `/lp/instagram`: Variante `instagram` para tráfego vindo de anúncios/posts do Instagram.
    -   `/lp/whatsapp`: Variante `whatsapp` para compartilhamento viral em grupos de WhatsApp.
    -   `/lp/google`: Variante `google` para campanhas de busca paga (Google Ads).
    -   `/lp/facebook`: Variante `facebook` com ênfase em garantias e reembolso incondicional de 7 dias.
    -   `/lp/reddit`: Variante `reddit` para fóruns de tecnologia, focada na engine técnica de injeção de palavras-chave.
    -   `/lp/linkedin`: Variante `linkedin` voltada para profissionais ativos na rede corporativa.
    -   `/lp/estagio`: Variante `estagio` segmentada para estudantes e candidatos a estágio.
    -   `/lp/junior`: Variante `junior` para desenvolvedores juniores em início de carreira técnica.
    -   `/lp/gupy`: Variante `gupy` voltada para candidatos que enfrentam triagens do ATS Gupy/Kenoby.
    -   `/lp/tech`: Variante `tech` para expor o funcionamento da NLP e engenharia de compatibilidade ATS.
    -   `/lp/template-gratis`: Isca digital de captação de leads (`template-gratis`) oferecendo um modelo em DOCX editável e limpo para ATS.
    -   `/lp/template-gratis-obrigado`: Página de obrigado (`template-gratis-obrigado`) com upsell imediato para o otimizador com IA.

#### B. Rotas Canônicas (Foco em SEO Orgânico)
Páginas criadas fisicamente no diretório raiz `apps/front/src/app/` com caminhos semânticos no Next.js para capturar tráfego de pesquisa orgânica no Google. Possuem metadados de SEO estáticos bem estruturados: title, description, Open Graph, Twitter Card, robots e canonical limpo.

| Rota | Componente Interno | Variante Utilizada | Tipo de Cabeçalho |
| :--- | :--- | :--- | :--- |
| `/` | `HomePage` | N/A (home transacional) | `RootHeader` |
| `/curriculo-com-ia` | `LandingPageClient` (local) | N/A (landing page completa de 14 seções) | `RootHeader` (com navegação) |
| `/curriculo-ats-gupy` | `LpPageClient` | `gupy` | `RootHeader` |
| `/curriculo-programador-junior` | `LpPageClient` | `junior` | `RootHeader` |
| `/curriculo-para-estagio` | `LpPageClient` | `estagio` | `RootHeader` |
| `/curriculo-primeiro-emprego` | `LpPageClient` | `primeiro-emprego` | `RootHeader` |
| `/curriculo-transicao-de-carreira` | `LpPageClient` | `transicao` | `RootHeader` |
| `/curriculo-em-ingles` | `LpPageClient` | `ingles` | `RootHeader` |
| `/lp/template-gratis` | `LpPageClient` | `template-gratis` | Página PLG orgânica |

> **Nota sobre o fluxo `/curriculo-com-ia`:** A landing page principal é uma estrutura comercial robusta, que possui seu próprio componente dinâmico local (`LandingPageClient.tsx`), incorporando seções como `BeforeAfterComparison`, `AnalysisPreviewSection`, `AudienceSection` e `FaqSection` organizadas em uma única página estática para maximizar a conversão orgânica global.

> **Nota de domínio canônico:** Todo SEO público usa `https://applin.com.br`. Não use `https://app.applin.com.br` em canonical, Open Graph, Twitter, JSON-LD, sitemap ou robots.

---

### 2. Estratégia de Cabeçalhos e Conversão

#### `RootHeader.tsx` — Páginas Orgânicas e `LpPageClient`
Utilizado na home, na landing principal `/curriculo-com-ia`, nas páginas canônicas de nicho e nas variantes renderizadas por `LpPageClient`.
*   **Conversão controlada:** Em páginas de landing, a navegação prioriza âncoras internas e CTAs para `/canvas`.
*   **Propagação de UTMs:** O hook `useUtmParams()` constrói a URL do CTA com os parâmetros UTM da página atual, garantindo que o usuário leve as tags até o `/canvas`.
*   **Disciplina para tráfego pago:** Páginas `/lp/*` de campanha não recebem blocos de links internos SEO e não entram no sitemap.
*   **CTA encapsulado em `<Suspense>`:** O componente `HeaderCTA` usa `useUtmParams()` (que depende de `useSearchParams`), exigindo um boundary `<Suspense>` para não quebrar o build estático do Next.js.
    ```tsx
    <Suspense fallback={<Button variant="brand"><Link href="/canvas">Criar currículo grátis</Link></Button>}>
        <HeaderCTA className="h-10 rounded-xl px-5 font-semibold" />
    </Suspense>
    ```

---

### 3. Componente `LpPageClient` — Renderização Condicional de Seções

O `LpPageClient` (`apps/front/src/components/landing/LpPageClient.tsx`) é o motor que monta as páginas de campanha. Ele:
1.  Recebe a `variant` como prop.
2.  Busca a configuração no `landingPagesRegistry[variant]` (fallback para `google`).
3.  Renderiza **condicionalmente** as seções com base no array `sections` da variante.
4.  Injeta analytics (`trackEvent('visitou_lp_segmentada', { variant, ...utmParams })`).
5.  Adiciona um CTA Final fixo em todas as variantes: "Teste grátis. Pague só se gostar."

**Seções disponíveis:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.

---

### 4. Catálogo de Variantes (Copywriting Completo)

Todas as cópias abaixo estão centralizadas no arquivo fonte `apps/front/src/config/landingPages.ts`. O preço é dinâmico via `MICRO_SAAS_PRICE_LABEL` (atualmente R$ 19,00). Qualquer agente ou copywriter deve utilizar estes textos como base para criar e-mails, anúncios e criativos.

#### 📱 Tráfego: Instagram (`/lp/instagram`)
*   **Seções Ativas:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 📲 Viu no Instagram?
*   **Headline:** Seu currículo pode estar travando suas entrevistas.
*   **Subheadline:** Cole a vaga, envie seu currículo e a IA adapta tudo em menos de 3 minutos — com score ATS, palavras-chave e PDF profissional. Grátis para testar.
*   **CTA Principal:** Testar grátis agora
*   **Trust Line:** Preview e análise gratuitos. Pague apenas R$ 19,00 se gostar.
*   **Bullets de Valor:**
    1. Score ATS grátis antes de pagar
    2. Sem cadastro ou senha
    3. PDF + DOCX no seu e-mail

#### 💬 Tráfego: WhatsApp (`/lp/whatsapp`)
*   **Seções Ativas:** `comoFunciona`, `analysisPreview`, `value`, `pricing`, `faq`.
*   **Badge:** 💬 Recebeu esse link?
*   **Headline:** Currículo pronto para essa vaga. Sem cadastro.
*   **Subheadline:** Envie seu currículo, cole a descrição da vaga e receba uma versão adaptada em minutos. Veja o resultado antes de pagar qualquer coisa.
*   **CTA Principal:** Adaptar meu currículo
*   **Trust Line:** Grátis para testar. R$ 19,00 para baixar PDF + DOCX.
*   **Bullets de Valor:**
    1. Resultado em menos de 3 minutos
    2. Pague só se gostar do resultado
    3. Sem assinatura ou mensalidade
*   **Nota estratégica:** Sem `socialProof` e `testimonials` — foco direto para conversão rápida em contexto de mensagem pessoal.

#### 🎁 Isca Digital (PLG): Template Grátis (`/lp/template-gratis`)
*   **Estratégia:** Product-Led Growth (PLG) para capturar topo de funil com alto volume e custo por lead reduzido.
*   **Mecânica:** O usuário cadastra apenas o e-mail em troca do envio automático do template "Modelo de Currículo ATS" (DOCX).
*   **Conversão Imediata (Upsell):** Após o cadastro, o usuário é redirecionado para a página de obrigado (`/lp/template-gratis-obrigado`) que já realiza o pitch para a ferramenta completa de IA.
*   **E-mail Transacional:** O e-mail disparado pelo Amazon SES via `LeadsService` não possui anexos pesados; ele injeta uma *Presigned URL* segura válida por 7 dias, baixando o modelo estático do S3. No mesmo e-mail, há um botão de conversão (CTA) com UTMs embarcadas apontando para o `/canvas`.
*   **Segurança:** A rota de captura (`POST /leads/capture`) possui `Throttler` (3 requisições por hora por IP) e proteção de Idempotência (bloqueia tentativas repetidas do mesmo e-mail dentro de 24h retornando status 429), impedindo esgotamento de cotas do Amazon SES e *mail-bombing*.

#### 🔍 Tráfego: Google (`/lp/google`)
*   **Seções Ativas:** `socialProof`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🎯 Currículo otimizado para ATS
*   **Headline:** Score ATS grátis. Download por R$ 19,00.
*   **Subheadline:** A IA analisa a vaga, identifica palavras-chave críticas e adapta seu currículo para passar na triagem automática (ATS). Veja o score completo antes de pagar.
*   **CTA Principal:** Ver meu Score ATS grátis
*   **Trust Line:** Preview 100% gratuito. Pague R$ 19,00 apenas para baixar.
*   **Bullets de Valor:**
    1. Score ATS com detalhes completos
    2. Pagamento único, sem assinatura
    3. Entrega por e-mail em minutos

#### 🛡️ Tráfego: Facebook Ads (`/lp/facebook`)
*   **Seções Ativas:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🔒 Seguro e Garantido
*   **Headline:** Chega de ser ignorado pelo RH. Adapte seu currículo.
*   **Subheadline:** Seu currículo antigo não passa nos robôs modernos. Nossa Inteligência Artificial reescreve seu currículo para a vaga exata que você quer. Pague só se gostar.
*   **CTA Principal:** Refazer meu currículo agora
*   **Trust Line:** Satisfação garantida ou seu dinheiro de volta. Apenas R$ 19,00.
*   **Bullets de Valor:**
    1. Garantia incondicional de 7 dias
    2. Pagamento seguro via Mercado Pago
    3. Sem assinaturas ou surpresas

#### 👾 Tráfego: Reddit (`/lp/reddit`)
*   **Seções Ativas:** `comoFunciona`, `analysisPreview`, `value`, `pricing`, `faq`.
*   **Badge:** ⚡ Bypass ATS Bots
*   **Headline:** Otimize seu CV contra sistemas ATS burros.
*   **Subheadline:** Suba o PDF, cole a Job Description e a IA injeta as keywords corretas com o contexto ideal para furar o bloqueio dos ATS. Preview grátis.
*   **CTA Principal:** Hackear meu CV
*   **Trust Line:** No bullshit. Você testa de graça e paga R$ 19,00 no download.
*   **Bullets de Valor:**
    1. Keyword injection automatizada
    2. Preview HTML imediato sem login
    3. Exportação limpa em PDF e DOCX
*   **Nota estratégica:** Sem `socialProof` e `testimonials` — linguagem direta e técnica para o público Reddit.

#### 🔵 Tráfego: LinkedIn (`/lp/linkedin`)
*   **Seções Ativas:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🔵 Viu essa vaga no LinkedIn?
*   **Headline:** Você vê vagas incríveis no LinkedIn. Mas o ATS não vê você.
*   **Subheadline:** Cole a vaga que você viu no LinkedIn, envie seu currículo atual e a IA identifica exatamente por que você não está sendo chamado — e reescreve seu CV para passar na triagem automática. Score ATS completo. Grátis para testar.
*   **CTA Principal:** Analisar meu currículo grátis
*   **Trust Line:** Preview e análise gratuitos. Pague apenas R$ 19,00 se quiser o PDF + DOCX profissional.
*   **Bullets de Valor:**
    1. Score ATS detalhado: veja onde seu currículo perde pontos
    2. Reescrita baseada nas keywords da vaga que você viu
    3. Sem assinatura — pagamento único só se decidir baixar

#### 🎓 Nicho: Estágio (`/curriculo-para-estagio`)
*   **Seções Ativas:** `socialProof`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🎓 Oportunidade: Estágio
*   **Headline:** Sem experiência? Destaque seu potencial no currículo.
*   **Subheadline:** Nossa IA sabe exatamente como traduzir projetos acadêmicos e habilidades comportamentais na linguagem que o RH procura para vagas de estágio e trainee.
*   **CTA Principal:** Criar currículo de estágio
*   **Trust Line:** Otimize e veja o resultado de graça. Pague apenas R$ 19,00 para baixar.
*   **Bullets de Valor:**
    1. Foco em habilidades e potencial
    2. Realce de projetos da faculdade
    3. Sem necessidade de experiência prévia

#### 💻 Nicho: Programador Júnior (`/curriculo-programador-junior`)
*   **Seções Ativas:** `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 💻 Vagas Junior e Pleno
*   **Headline:** O currículo tech perfeito para furar a bolha Junior.
*   **Subheadline:** Destacar as stacks corretas é o que te separa da entrevista técnica. A IA adapta seu perfil exatamente para as exigências da stack da vaga desejada.
*   **CTA Principal:** Otimizar perfil tech
*   **Trust Line:** Veja seu ATS Score gratuitamente. Faça o download por apenas R$ 19,00.
*   **Bullets de Valor:**
    1. Ajuste fino de Hard e Soft Skills
    2. Score ATS detalhado por tecnologia
    3. Formatação aprovada por tech recruiters

#### 🎯 Nicho: Gupy (`/curriculo-ats-gupy`)
*   **Seções Ativas:** `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🎯 Vagas Gupy / Kenoby
*   **Headline:** Passe na triagem da Gupy sem depender da sorte.
*   **Subheadline:** O segredo da Gupy é o mapeamento exato de palavras-chave. Nossa IA analisa a descrição da vaga e reescreve suas experiências para dar match na inteligência artificial do RH.
*   **CTA Principal:** Aumentar meu Match na Gupy
*   **Trust Line:** Teste o match gratuitamente. Baixe o PDF final por só R$ 19,00.
*   **Bullets de Valor:**
    1. Aumento drástico de Match/Aderência
    2. Injeção inteligente de palavras-chave
    3. Modelo sem formatações que quebram o parser

---

### 5. Resumo Visual — Mapa de Variantes

| Variante | Rota(s) | Seções (qtd) | Público-Alvo |
|----------|---------|:------------:|--------------|
| `instagram` | `/lp/instagram` | 8 | Tráfego de stories/bio |
| `whatsapp` | `/lp/whatsapp` | 5 | Mensagem direta/grupos |
| `google` | `/lp/google` | 7 | Tráfego pago Google Ads |
| `facebook` | `/lp/facebook` | 8 | Tráfego Meta Ads |
| `reddit` | `/lp/reddit` | 5 | Devs e comunidades tech |
| `linkedin` | `/lp/linkedin` | 8 | Profissionais no LinkedIn |
| `estagio` | `/lp/estagio`, `/curriculo-para-estagio` | 7 | Universitários sem XP |
| `junior` | `/lp/junior`, `/curriculo-programador-junior` | 7 | Devs iniciantes |
| `gupy` | `/lp/gupy`, `/curriculo-ats-gupy` | 7 | Candidatos a vagas Gupy/Kenoby |
| `primeiro-emprego` | `/lp/primeiro-emprego`, `/curriculo-primeiro-emprego` | 7 | Candidatos ao primeiro emprego |
| `transicao` | `/lp/transicao`, `/curriculo-transicao-de-carreira` | 7 | Profissionais em transição de carreira |
| `ingles` | `/lp/ingles`, `/curriculo-em-ingles` | 7 | Candidatos a vagas internacionais |
| `template-gratis` | `/lp/template-gratis` | PLG | Lead magnet orgânico |
| *(landing completa)* | `/curriculo-com-ia` | 14 | SEO orgânico genérico |

---

> [!TIP]
> Qualquer futura alteração nas copies acima deve ser refletida primariamente no código TypeScript `landingPages.ts` para ser renderizada nas páginas correspondentes de forma automática.

---

## Estratégia de SEO Técnico

O domínio público principal do Applin é `https://applin.com.br`. O subdomínio `https://app.applin.com.br` não deve aparecer em `metadataBase`, canonical, Open Graph, Twitter Card, JSON-LD, sitemap ou robots.

### Metadata orgânica

- `metadataBase` fica centralizado em `apps/front/src/app/layout.tsx`.
- Cada página orgânica declara title único, description única, canonical próprio, `openGraph.url` próprio e `robots: { index: true, follow: true }`.
- `/` e `/curriculo-com-ia` são páginas distintas, sem redirect entre elas.
- A home usa o posicionamento "Currículo com IA e Score ATS Grátis".
- `/curriculo-com-ia` usa o posicionamento "Currículo com IA para Cada Vaga" e aprofunda otimização ATS.

### Sitemap e robots

`apps/front/src/app/sitemap.ts` inclui apenas páginas públicas, canônicas e indexáveis:

- `/`
- `/curriculo-com-ia`
- `/curriculo-ats-gupy`
- `/curriculo-programador-junior`
- `/curriculo-para-estagio`
- `/curriculo-primeiro-emprego`
- `/curriculo-transicao-de-carreira`
- `/curriculo-em-ingles`
- `/lp/template-gratis`
- `/ajuda`
- `/privacidade`
- `/termos`
- `/reembolso`

Não usar `new Date()` como `lastModified` artificial. `apps/front/src/app/robots.ts` permite rastreamento público e declara `https://applin.com.br/sitemap.xml`. Não bloquear no `robots.txt` rotas que precisam ser lidas para processar `noindex`.

### Indexação por tipo de página

- Rotas orgânicas `/curriculo-*`, home e `/lp/template-gratis`: `index, follow`.
- Rotas operacionais como `/canvas`, `/pedido/*`, `/admin/*`, feedback, unsubscribe, login/cadastro/senha/token/retorno de pagamento/edição/obrigado: `noindex, follow`.
- LPs de campanha como `/lp/google`, `/lp/facebook`, `/lp/instagram`, `/lp/linkedin`, `/lp/whatsapp`, `/lp/reddit`, `/lp/junior`, `/lp/estagio`, `/lp/gupy`, `/lp/tech`, `/lp/ingles`, `/lp/primeiro-emprego`, `/lp/transicao` e `/lp/template-gratis-obrigado`: `noindex, follow`.
- Exceção: `/lp/template-gratis` permanece orgânica enquanto tiver conteúdo único e canonical próprio.

### Links internos e dados estruturados

- `apps/front/src/components/seo/RelatedResumeGuides.tsx` centraliza links internos entre guias usando `next/link`.
- Home aponta para todos os guias orgânicos; páginas de nicho mostram de 3 a 5 relacionadas; nenhuma página linka para si mesma.
- Não inserir blocos de links SEO em LPs de campanha pagas nem criar lista grande no footer.
- `apps/front/src/components/seo/StructuredData.tsx` centraliza JSON-LD.
- Home usa `Organization` e `WebSite` coerentes com `https://applin.com.br`.
- `/curriculo-com-ia` usa `SoftwareApplication` com `Offer` em BRL, preço vindo de `MICRO_SAAS_PRICE` e descrição usando `MICRO_SAAS_PRICE_LABEL`.
- Não usar `aggregateRating` sem avaliações reais, públicas, verificáveis e visíveis; "currículos analisados" não é review.
- `FAQPage` só deve existir quando perguntas e respostas estiverem visíveis no HTML inicial e corresponderem exatamente ao conteúdo renderizado.

### Open Graph

`apps/front/src/app/opengraph-image.tsx` gera a imagem padrão de compartilhamento com `ImageResponse`, aproximadamente `1200x630`, contendo marca Applin, "Currículo com IA" e referência a Score ATS. Metadata global, Open Graph e Twitter Card usam essa imagem com largura, altura, alt descritivo e Twitter `summary_large_image`.

Detalhamento operacional: [`seo-tecnico.md`](seo-tecnico.md).

---

Guia de Rastreamento & Analytics — GA4 & PostHog

## Guia de Rastreamento & Analytics — GA4 & PostHog

Este guia explica como funciona a infraestrutura de dados e comportamento do usuário do **Applin**, detalhando a integração simultânea do **Google Analytics 4 (GA4)** e do **PostHog** para gerar inteligência de aquisição de clientes e otimização de produto.

---

### 🎯 Por que usar as duas ferramentas?

Embora pareçam concorrentes, o GA4 e o PostHog resolvem problemas diferentes e complementares:

| Característica | Google Analytics 4 (GA4) | PostHog |
| :--- | :--- | :--- |
| **Foco Principal** | **Marketing & Aquisição** (Tráfego externo) | **Produto & Conversão** (Comportamento interno) |
| **Público-Alvo** | Gestores de Tráfego, Mídia Paga (Google Ads) | Product Managers, Desenvolvedores, Designers |
| **Principais Métricas** | Origem de tráfego (UTMs), Sessões, SEO, CAC | Replays de Sessão, Funis de Conversão, Feature Flags |
| **Integrações Fortes** | Google Ads, Google Search Console, Looker Studio | Rastreamento de cliques (*autocapture*), Heatmaps |
| **Relação com AdBlock** | Geralmente bloqueado por adblockers e navegadores estritos | Bloqueado na versão cliente (contornável com proxy) |

---

### ⚡ Como o Fluxo de Dados Funciona (Arquitetura)

Para manter o código limpo, modular e desacoplado, o Applin utiliza um **ponto centralizado de disparo** no frontend. Os componentes visuais não sabem que o GA4 ou o PostHog existem; eles apenas chamam a função `trackEvent`.

```mermaid
graph TD
    User([Usuário no Navegador]) -->|Iterage com a Página| Page[Componentes Next.js]
    Page -->|Chama| trackEvent[lib/analytics.ts - trackEvent]
    
    subgraph Central de Rastreamento
        trackEvent --> Logger[Logger do Console]
        trackEvent --> CustomEvent[CustomEvent - applin:analytics]
        trackEvent --> GA4[GA4 - window.gtag]
        trackEvent --> PostHog[PostHog SDK - posthog-js]
    end

    GA4 -->|Envia para| GoogleServers[Servidores do Google Analytics]
    PostHog -->|Envia para| PostHogServers[Servidores do PostHog Cloud]
```

#### 1. Inicialização do PostHog
No root `layout.tsx`, a aplicação é envolvida pelo `<PostHogProvider>`. Este provedor lê a chave pública `NEXT_PUBLIC_POSTHOG_KEY` e inicia o SDK da biblioteca cliente:
* Ativa a escuta de navegação de página única (SPA).
* Ativa as gravações de tela em segundo plano (*session replays*).
* Permite capturar eventos de forma dinâmica.

#### 2. Inicialização do GA4
O Next.js injeta a tag global do Google (`gtag.js`) utilizando o componente `<Script>` com a estratégia `afterInteractive`. Isso significa que os scripts de marketing só carregam **após** a página estar interativa para o usuário, priorizando a velocidade percebida e a nota do Lighthouse (PageSpeed).

---

### 📊 Eventos Mapeados no MVP

O Applin já conta com eventos mapeados nos pontos estratégicos de conversão. Qualquer novo evento adicionado com `trackEvent(nome, propriedades)` será capturado por ambos os sistemas de forma instantânea.

* `visitou_landing`: Disparado quando um visitante acessa a página inicial.
* `visualizou_precos_landing`: Disparado quando o usuário rola até a seção de planos e preços na home.
* `checkout_started`: Disparado no momento em que o usuário clica para efetuar um pagamento (Sheet/modal de faturamento aberto).
* `purchase_completed`: Disparado após a confirmação de transação aprovada do Mercado Pago.
* `resume_generated`: Disparado quando o currículo adaptado por Inteligência Artificial é gerado com sucesso pelo backend.

---

### 💡 Como Obter Insights Valiosos

#### 1. Otimização de Anúncios no GA4
* **Atribuição de Mídia Paga**: O GA4 é essencial para quem roda tráfego pago (Google Ads, Meta Ads). Ele rastreia qual campanha trouxe o usuário que de fato concluiu o evento `purchase_completed`.
* **Funil de Aquisição**: Permite analisar se os usuários oriundos do tráfego orgânico (SEO) convertem mais do que o tráfego direto.

#### 2. Engenharia de Conversão no PostHog
* **Session Replays (Gravações de Sessão)**: Vá no PostHog ➔ Replays. Você pode assistir a vídeos de usuários reais interagindo com o formulário de currículo do Applin. 
  * *Insight*: Se você notar que vários usuários clicam repetidamente em um botão e saem da página, ali existe uma falha de usabilidade (ex: botão confuso ou erro de validação escondido).
* **Friction Points (Pontos de Atrito)**: Crie um funil no PostHog composto por:
  1. `visitou_landing`
  2. `checkout_started`
  3. `purchase_completed`
  O PostHog calculará automaticamente a taxa de abandono em cada etapa. Você pode clicar no grupo de usuários que abandonou no passo 2 e assistir especificamente à gravação deles para entender o motivo do abandono.

---

### 🛠️ Diagnóstico e Boas Práticas

#### AdBlockers e Navegadores Focados em Privacidade
Navegadores como o Brave (com Shield ativado) ou extensões como uBlock Origin bloqueiam requisições de telemetria diretamente no navegador (`net::ERR_BLOCKED_BY_CLIENT`). 

> [!WARNING]
> **Testes Locais**: Lembre-se de desativar os escudos de privacidade e AdBlocks em seu ambiente de testes local (`localhost`) para validar o fluxo das tags.

#### Evolução Recomendada para o Futuro
Conforme o Applin cresce e escala em vendas, recomendamos implementar o **PostHog Server-Side Tracking** ou configurar um **Reverse Proxy**. Isso redireciona o tráfego de monitoramento para o seu próprio subdomínio (ex: `applin.com.br/ingest`), fazendo com que o rastreamento passe intacto pelos bloqueadores e forneça dados financeiros 100% fiéis em seus dashboards de produto.

---

Guia Prático: Como usar parâmetros UTM nos seus links

## Guia Prático: Como usar parâmetros UTM nos seus links

Seja muito bem-vindo ao guia de utilização de parâmetros **UTM (Urchin Tracking Module)**. Este documento foi criado para ajudar você a rastrear de onde vêm os seus clientes e quais campanhas ou redes sociais trazem mais vendas para o seu **Micro-SaaS**.

---

### O que são parâmetros UTM?

Parâmetros UTM são pequenos sufixos (tags) que você adiciona no final do link do seu site (por exemplo, a página `/canvas`). Quando um usuário clica em um link com essas tags, a nossa aplicação captura e salva essas informações no banco de dados quando uma transação é criada.

Com isso, você consegue ver no seu **Painel Administrativo** qual canal ou link exato gerou aquela venda.

Nós configuramos o sistema para rastrear os três parâmetros principais e mais importantes do mercado:

1. **`utm_source` (Origem)**: *Quem* está enviando o tráfego.
   - *Exemplos:* `instagram`, `whatsapp`, `google`, `facebook`, `newsletter`.
2. **`utm_medium` (Meio)**: *Como* o tráfego está vindo (o tipo de canal).
   - *Exemplos:* `bio` (link da bio), `stories` (link nos stories), `cpc` (anúncio pago), `organic` (post orgânico), `grupo-vip`.
3. **`utm_campaign` (Campanha)**: *Qual* promoção ou esforço de marketing específico motivou a visita.
   - *Exemplos:* `promocao-junho`, `lancamento-v1`, `desconto-parceiro`.

---

### Como estruturar um link com UTM

A estrutura básica de um link com UTM consiste na URL do seu site, seguida por um ponto de interrogação `?`, e os parâmetros separados pelo caractere `&`.

#### A Fórmula:
```text
https://seusite.com/caminho?utm_source=ORIGEM&utm_medium=MEIO&utm_campaign=CAMPANHA
```

> [!IMPORTANT]
> **Atenção às regras de sintaxe:**
> - O primeiro parâmetro sempre começa com `?`.
> - Os parâmetros seguintes são conectados por `&`.
> - **Não use espaços, acentos ou caracteres especiais** nos valores das UTMs. Prefira hífens `-` para separar palavras.
> - **Sempre use letras minúsculas**. Para o sistema, `Instagram` e `instagram` serão tratados como origens diferentes.

---

### Exemplos Práticos para Copiar e Usar

Aqui estão exemplos prontos que você pode adaptar para divulgar o seu link `/canvas` em diferentes canais:

#### 1. Instagram
* **Para colocar no link da Bio:**
  ```text
  https://applin.com.br/canvas?utm_source=instagram&utm_medium=bio&utm_campaign=perfil-principal
  ```
* **Para usar nos Stories:**
  ```text
  https://applin.com.br/canvas?utm_source=instagram&utm_medium=stories&utm_campaign=desconto-24h
  ```

#### 2. WhatsApp
* **Para enviar em Grupos de Vagas ou Clientes:**
  ```text
  https://applin.com.br/canvas?utm_source=whatsapp&utm_medium=grupo-vip&utm_campaign=dica-curriculo
  ```
* **Para enviar no contato no 1x1 (Direct/Privado):**
  ```text
  https://applin.com.br/canvas?utm_source=whatsapp&utm_medium=direct&utm_campaign=abordagem-candidatos
  ```

#### 3. Parcerias ou Influenciadores
* **Link para dar a um parceiro divulgar:**
  ```text
  https://applin.com.br/canvas?utm_source=parceiro-joao&utm_medium=influencer&utm_campaign=cupom-joao10
  ```

#### 4. Anúncios Pagos (Meta Ads / Google Ads)
* **Para anúncios de tráfego no Facebook/Instagram:**
  ```text
  https://applin.com.br/canvas?utm_source=facebook-ads&utm_medium=cpc&utm_campaign=conversao-curriculos
  ```

#### 5. Landing Pages do Applin (já configurados automaticamente)
As landing pages em `/lp/*` já possuem propagação automática de UTMs. Se o usuário acessa:
```text
https://applin.com.br/lp/instagram?utm_source=instagram&utm_medium=stories&utm_campaign=teste
```
O botão CTA da landing page automaticamente construirá o link para o `/canvas` com os mesmos parâmetros, sem perda de atribuição.

---

### Boas Práticas para o Sucesso

* **Seja Consistente:** Escolha um padrão e siga-o. Se você usar `whats`, `whatsapp` e `WhatsApp`, as métricas ficarão espalhadas no painel. Recomendamos adotar sempre `whatsapp`.
* **Crie uma Planilha Simples:** Mantenha uma planilha simples listando os links gerados para você lembrar o que cada tag significa.
* **Use Encurtadores se Necessário:** Links com UTMs tendem a ficar longos. Se você for colar o link diretamente em um post de texto, pode usar encurtadores como o **Bitly** ou **TinyURL** para deixá-lo mais amigável. As UTMs continuarão funcionando após o redirecionamento.

---

### Como visualizar os resultados

Agora que você configurou as UTMs em seus links divulgados:
1. Acesse o seu **Painel Administrativo** no site.
2. Vá até a aba **Transações**.
3. No topo, você verá o card **"Desempenho por UTM Source"** listando as origens que mais geraram faturamento e o número de vendas correspondentes (ordenado por receita decrescente).
4. Na tabela de transações, cada linha exibe os campos `utmSource`, `utmMedium` e `utmCampaign` de cada compra efetuada.
5. Transações sem UTM aparecem agrupadas como **"Direto / Orgânico"** nos cards de desempenho.

---

### 🛠️ Arquitetura Técnica e Propagação (Next.js App Router)

Do ponto de vista de engenharia no frontend, o rastreamento das UTMs percorre dois estágios: **propagação na landing page** e **persistência no canvas**.

#### Estágio 1: Propagação nas Landing Pages (`useUtmParams` hook)

O hook `useUtmParams()` (`apps/front/src/hooks/useUtmParams.ts`) é responsável por ler UTMs da URL atual e construir links de CTA com essas tags propagadas.

1.  **Acesso à Query String:** O hook consome `useSearchParams()` do Next.js para extrair `utm_source`, `utm_medium` e `utm_campaign` da URL atual.
2.  **Construção de URL:** O método `buildCanvasUrl()` retorna a URL `/canvas?utm_source=X&utm_medium=Y&utm_campaign=Z` com os parâmetros encontrados. Se não houver UTMs, retorna apenas `/canvas`.
3.  **Utilização:** Consumido pelo `RootHeader` (CTA de topo) e pelo `LpPageClient` (botão CTA final) para garantir que o clique de conversão leve o usuário ao canvas com as tags intactas.
4.  **Exigência de `<Suspense>`:** Como `useSearchParams()` desativa o Static Generation se não for isolado, **todo componente que utiliza `useUtmParams()` DEVE estar dentro de um boundary `<Suspense>`**. Exemplo no `RootHeader.tsx`:
    ```tsx
    <Suspense fallback={<Button variant="brand"><Link href="/canvas">Criar currículo grátis</Link></Button>}>
        <HeaderCTA className="h-10 rounded-xl px-5 font-semibold" />
    </Suspense>
    ```

#### Estágio 2: Persistência no Canvas (`sessionStorage`)

Quando o usuário chega ao `/canvas` com os parâmetros UTM na URL, o componente `CanvasFlow.tsx` faz a persistência:

1.  **Captura no mount:** Um `useEffect` lê a query string com `new URLSearchParams(window.location.search)` e grava cada UTM encontrado no `sessionStorage`:
    ```ts
    sessionStorage.setItem('utm_source', utmSource);
    sessionStorage.setItem('utm_medium', utmMedium);
    sessionStorage.setItem('utm_campaign', utmCampaign);
    ```
2.  **Escopo da sessão:** O uso de `sessionStorage` (e não `localStorage`) significa que a atribuição persiste enquanto a aba do navegador estiver aberta. Se o usuário fechar a aba e voltar, as UTMs são perdidas — o que é comportamento intencional para evitar atribuições falsas em sessões futuras.
3.  **Injeção no Checkout:** No momento do `handleStartCheckout()`, o `CanvasFlow` recupera os valores do `sessionStorage` e os envia no payload de `POST /billing/public-checkout`:
    ```ts
    const utmSource = sessionStorage.getItem('utm_source') || undefined;
    const utmMedium = sessionStorage.getItem('utm_medium') || undefined;
    const utmCampaign = sessionStorage.getItem('utm_campaign') || undefined;
    
    billingService.createPublicCheckout(email, resumeId, publicEditToken, '/canvas', utmSource, utmMedium, utmCampaign);
    ```
4.  **Backend persiste na transação:** O endpoint `POST /billing/public-checkout` grava `utmSource`, `utmMedium` e `utmCampaign` diretamente no registro da transação no DynamoDB, tornando-os visíveis no Painel Admin.

#### Diagrama do Fluxo Completo

```
[Landing Page /lp/instagram?utm_source=instagram&utm_medium=stories]
       │
       │ useUtmParams() lê da URL → buildCanvasUrl()
       ▼
[CTA redireciona → /canvas?utm_source=instagram&utm_medium=stories]
       │
       │ CanvasFlow useEffect → sessionStorage.setItem(...)
       ▼
[Usuário otimiza currículo... navega normalmente]
       │
       │ handleStartCheckout() → sessionStorage.getItem(...)
       ▼
[POST /billing/public-checkout { ..., utmSource, utmMedium, utmCampaign }]
       │
       │ Backend grava na transação DynamoDB
       ▼
[Painel Admin /admin → Aba Transações → Card "Desempenho por UTM Source"]
```

---



Arquitetura e Fluxo de Email Marketing — Applin

## Arquitetura e Fluxo de Email Marketing — Applin

Este documento detalha o funcionamento de ponta a ponta da régua de comunicação por e-mail no Applin, englobando a recuperação de paywall (não-pagantes) e engajamento pós-compra (pagantes), além das especificações de conformidade legal, testes e infraestrutura técnica de entrega.

---

### 1. Funil de Recuperação de Paywall (Clientes Não-Pagantes)

Este funil é ativado quando um usuário gera um currículo otimizado no preview público, insere seu e-mail e fornece consentimento LGPD. O fluxo é composto por **5 e-mails automáticos** projetados para quebrar objeções e incentivar a conversão.

#### Fluxo de Gatilhos e Atrasos (Régua de Recuperação)
*   **Gatilho**: Finalização da geração pública do currículo (`POST /resumes/public/generate`).
*   **Cancelamento automático**:
    *   Se o usuário realizar o pagamento via Pix/Cartão, o webhook de faturamento chama `cancelByResumeId`, cancelando todos os agendamentos pendentes com a razão `payment_approved`.
    *   Se o usuário gerar uma nova otimização sob o mesmo e-mail, as campanhas ativas da otimização antiga são canceladas e uma nova régua é disparada (razão: `new_resume_generated`).

#### Grade de Disparos da Recuperação
1.  **E-mail 1 — Lembrete de Otimização ATS e Teaser Personalizado**
    *   **Tipo**: `paywall_recovery_1`
    *   **Atraso**: 2 horas (configurado por `EMAIL_RECOVERY_1_DELAY_MS`).
    *   **Assunto**: `[Nome], 3 pontos que estão travando seu currículo no ATS`
    *   **Diferencial**: Exibe o score real de compatibilidade ATS obtido (ex: `82% de compatibilidade`) e uma prévia contendo as 3 principais palavras-chave ausentes e 5 competências válidas encontradas pelo `RecoveryEmailEnricher` a fim de impulsionar a curiosidade e comprovar a precisão do diagnóstico.
2.  **E-mail 2 — Autoridade e Prova Social (Histórias de Sucesso)**
    *   **Tipo**: `paywall_recovery_2`
    *   **Atraso**: 24 horas (`EMAIL_RECOVERY_2_DELAY_MS`).
    *   **Assunto**: `[Nome], por que 7 em cada 10 currículos são eliminados antes de um humano ler`
    *   **Diferencial**: Conta a história de um usuário real ("Caso do Lucas") que obteve entrevistas em 4 dias usando a Applin, reforçando a seriedade de ferramentas como Gupy, Greenhouse e Workday.
3.  **E-mail 3 — Apresentação do Score e Bloco Visual Bloqueado**
    *   **Tipo**: `paywall_recovery_3`
    *   **Atraso**: 48 horas (`EMAIL_RECOVERY_3_DELAY_MS`).
    *   **Assunto**: `[Nome], você viu o score de compatibilidade do seu currículo?`
    *   **Diferencial**: Inclui o painel visual com a barra de score e indicador de cadeado trancado, estimulando o desejo de desbloquear o relatório completo.
4.  **E-mail 4 — Quebra de Objeções de Preço e Risco Zero**
    *   **Tipo**: `paywall_recovery_4`
    *   **Atraso**: 72 horas (`EMAIL_RECOVERY_4_DELAY_MS`).
    *   **Assunto**: `[Nome], menos que um café. Garantia de 7 dias.`
    *   **Diferencial**: Foca no valor acessível (R$ 19,00) e na política de garantia incondicional de reembolso de 7 dias, desfazendo resistências de pagamento.
5.  **E-mail 5 — Escassez e Exclusão Segura (Último Aviso)**
    *   **Tipo**: `paywall_recovery_5`
    *   **Atraso**: 6 dias (144 horas - `EMAIL_RECOVERY_5_DELAY_MS`).
    *   **Assunto**: `[Nome], último aviso: seu acesso expira amanhã`
    *   **Diferencial**: Alerta sobre a expiração iminente do link de download e a consequente exclusão dos dados temporários, aplicando o gatilho da escassez.

---

### 2. Funil de Relacionamento e Recompra (Clientes Pagantes)

Disparado assim que a transação transiciona para o estado `APPROVED_CREDITED`. Possui 5 etapas de engajamento operacional e reativação:

1.  **E-mail 1 — Verificação de Candidatura (Feedback Rápido)**
    *   **Tipo**: `paid_customer_usage_check`
    *   **Atraso**: 3 dias (72 horas - `EMAIL_PAID_USAGE_DELAY_MS`).
    *   **Assunto**: `[Nome], você já usou seu currículo em alguma vaga?`
    *   **Interatividade**: Contém dois botões rápidos (`👍 Sim, já usei` / `👎 Ainda não usei`). Ao clicar, o usuário bate no endpoint `POST /email-campaigns/interact` registrando a resposta.
2.  **E-mail 2 — Solicitação de Depoimento / Avaliação do Motor**
    *   **Tipo**: `paid_customer_feedback`
    *   **Atraso**: 5 dias (`EMAIL_PAID_FEEDBACK_DELAY_MS`).
    *   **Assunto**: `[Nome], como foi a experiência com o currículo Applin?`
3.  **E-mail 3 — Oferta de Recompra (Soft Sell para Novas Vagas)**
    *   **Tipo**: `paid_customer_repurchase_soft`
    *   **Atraso**: 10 dias (`EMAIL_PAID_REPURCHASE_DELAY_MS`).
    *   **Assunto**: `[Nome], aplicando para mais de uma vaga? Cada uma precisa de um currículo diferente.`
    *   **Diferencial**: Lembra o usuário que cada vaga exige uma calibração exclusiva de palavras-chave, oferecendo um link direto para nova otimização.
4.  **E-mail 4 — Coleta de Testemunho Oficial**
    *   **Tipo**: `paid_customer_testimonial_request`
    *   **Atraso**: 14 dias (`EMAIL_PAID_TESTIMONIAL_DELAY_MS`).
    *   **Assunto**: `[Nome], posso compartilhar sua experiência com o Applin?`
    *   **Filtro de Segurança**: Este e-mail é cancelado automaticamente se nas interações anteriores o cliente marcou que a experiência foi pior (`worse`) ou se ele já respondeu.
5.  **E-mail 5 — Reativação de Candidato (Soft Reactivation)**
    *   **Tipo**: `paid_customer_reactivation`
    *   **Atraso**: 30 dias (`EMAIL_PAID_REACTIVATION_DELAY_MS`).
    *   **Assunto**: `[Nome], ainda na busca? Sua última versão pode estar desatualizada.`

---

### 3. Mecanismo de Enriquecimento de Dados (`RecoveryEmailEnricher`)

Para alimentar os e-mails de recuperação com dados reais do currículo e da vaga, o serviço `RecoveryEmailEnricher` processa síncronamente:
1.  **Cálculo e Filtro de Keywords:** Limpa o job description removendo Stopwords (português/inglês) e termos genéricos de recrutamento.
2.  **Mapeamento de Stack:** Identifica tokens de tecnologia (`TECH_KEYWORD_INDICATORS`) presentes na vaga e compara com as competências reais (`AtsSkillGroup[]`) cadastradas no currículo do usuário.
3.  **Classificação de Dados:** Classifica os termos entre **Matched Keywords** (encontradas no currículo) e **Missing Keywords** (presentes na vaga, mas ausentes no currículo).
4.  **Extração de Título de Vaga:** Extrai o cargo-alvo procurando por termos como `Vaga:`, `Cargo:`, `Job Title:`, ou analisando a primeira linha do job description.
5.  **Payload Gerado:** Retorna um objeto `PersonalizedRecoveryData` com o score, título do cargo, 5 matched keywords, 3 missing keywords e contadores totais para preencher o template de e-mail.

---

### 4. Infraestrutura de E-mail, Privacidade e Segurança

#### Amazon SES Integration
O envio de e-mails utiliza a biblioteca oficial `Amazon SES`.
*   **Logo Base64 Nativo (logo-base64.ts):** Para evitar bloqueios de imagens externas pelos provedores de e-mail (que costumam ocultar imagens hospedadas em URLs externas), o logotipo oficial do Applin é codificado como uma string Base64 (`LOGO_FULL_BASE64`). No envio, a API anexa a imagem no payload de anexo (`attachments`) associando o identificador `cid:logo-full`.
*   **Footer Social Padronizado:** O rodapé de todas as comunicações (transacionais e marketing) foi centralizado com links de redes sociais (Instagram, TikTok, YouTube, Facebook) usando a cor padrão `#a0aec0` e com tags acessíveis (`aria-label`).

#### Descadastramento em Um Clique (RFC 8058 - One-Click Unsubscribe)
Em conformidade com as diretrizes do Gmail/Yahoo e LGPD, o Applin implementa um sistema de cancelamento robusto:
1.  **Headers de E-mail:** Os e-mails de marketing contêm os cabeçalhos:
    ```
    List-Unsubscribe: <https://api.applin.com.br/email-campaigns/unsubscribe?token=TOKEN_HMAC>
    List-Unsubscribe-Post: List-Unsubscribe=One-Click
    ```
2.  **Validação por HMAC-SHA256:** A URL de cancelamento é assinada usando um token gerado via `generateUnsubscribeToken(email, UNSUBSCRIBE_SECRET)`. Isso evita que robôs ou atacantes cancelem inscrições de terceiros por brute-force de IDs.
3.  **Endpoints HTTP no Controller:**
    *   `GET /email-campaigns/unsubscribe?token=...` - Disparado quando o usuário clica manualmente no link do rodapé. Verifica o token, cancela todas as réguas ativas do e-mail no DynamoDB e redireciona o usuário para `${frontendUrl}/unsubscribe?status=success`.
    *   `POST /email-campaigns/unsubscribe?token=...` - Disparado de forma silenciosa em segundo plano pelos servidores do Gmail/Yahoo quando o usuário clica no botão "Cancelar inscrição" no topo de seu leitor de e-mails (padrão RFC 8058).

#### Supressões e Auditoria
Antes de processar qualquer e-mail agendado, o Cron do backend faz uma consulta na API de supressões do Amazon SES:
`https://api.Amazon SES.com/emails/suppressions/{email}`. Se o e-mail estiver suprimido (rejeições anteriores ou spam complaints), a campanha é abortada com o status `CANCELLED` (razão: `unsubscribed`).

---

### 5. Painel de Testes para Administração (`/admin`)

Para fins de validação operacional e testes de design dos templates, a rota administrativa `/admin` e o controller correspondente oferecem formulários para disparos manuais de teste:

*   **`POST /admin/email-campaigns/test-recovery`:** Envia em sequência os 5 e-mails da régua de recuperação (paywall) e os 5 e-mails do funil de recompra para o e-mail informado (usando dados de simulação ou enriquecidos de um `resumeId` real). Introduz um delay de 1.5s entre disparos para respeitar os limites de requisições da API.
*   **`POST /admin/email-campaigns/test-all-emails`:** Dispara instantaneamente os 3 e-mails operacionais críticos:
    1.  *E-mail de Entrega do Produto* (`micro_saas_delivery`) - contendo links do S3 para PDF/DOCX e relatório ATS simulado.
    2.  *Confirmação de Pedido* (`order_created`) - com link de pagamento e status da transação.
    3.  *Lead Capture de Template ATS Grátis* (`lead_capture_template`).

---

---

## 6. Especificações Técnicas de E-mail e Entregabilidade

Para obter mais detalhes sobre a infraestrutura de envios, reputação de domínio e práticas para evitar a pasta de spam, consulte estes documentos complementares:

### A. Contexto e Estrutura dos E-mails da Applin (`docs/applin_email_templates_context.md`)
*   **Finalidade:** Guia completo de copywriting e estrutura de templates (HTML e Texto Puro) para auditorias de marca.
*   **Dualidade de Layouts (master-layout.ts):**
    -   `PERSONAL_PLAIN`: E-mails sem bordas, logotipos ou botões chamativos, imitando mensagens escritas à mão para maximizar a entrega na caixa **Principal** do Gmail/Outlook. Usado em e-mails de marketing, recuperação de paywall e iscas.
    -   `BRANDED_TRANSACTIONAL`: Layout institucional com logotipo discreto e botões estruturados, utilizado exclusivamente em mensagens pós-pagamento (entrega de arquivos, criação de pedidos) para passar credibilidade.
*   **Estratégia Multi-Sender (mail.service.ts):** Separador de remetentes baseado na finalidade do envio para isolar reputações de domínio:
    -   *Transacional:* `Applin <pedidos@applin.com.br>` (ou `MAIL_FROM`).
    -   *Marketing/Campanhas:* `Genildo da Applin <genildo@applin.com.br>` (ou `MAIL_FROM_MARKETING`).

### B. Plano de Quick Wins para Entregabilidade (`docs/email-deliverability-quick-wins.md`)
*   **Finalidade:** Ações de engenharia para evitar que e-mails caiam na aba "Promoções" do Gmail.
*   **Diretrizes de Conteúdo e Design:**
    -   Remoção de logotipos em anexo CID ou imagens desnecessárias dos e-mails de marketing.
    -   Remoção de links redundantes para redes sociais no rodapé.
    -   Simplificação de CTAs de botões para links azuis tradicionais de texto.
    -   Substituição de gatilhos promocionais de urgência e preço nos assuntos (ex: assuntos curtos, informais e em primeira pessoa).
