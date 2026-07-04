# Documentação de Landing Pages e Copywriting (Micro-SaaS)

Este documento é o **repositório central de copywriting e estruturação** de todas as páginas de conversão (Landing Pages) do Applin Micro-SaaS. Ele dita as regras de como cada página aborda um público diferente para maximizar a conversão.

---

## 1. Arquitetura de Roteamento (Next.js App Router)

A arquitetura do Applin utiliza duas abordagens de roteamento para as Landing Pages para balancear flexibilidade de marketing e SEO (Search Engine Optimization):

### A. Rotas Estáticas de Aquisição de Tráfego (`/lp/*`)
Páginas individuais criadas fisicamente na pasta `apps/front/src/app/lp/` (uma por variante). Cada arquivo `page.tsx` importa o componente `LpPageClient` passando a prop `variant` correspondente, que lê o copywriting do dicionário centralizado `landingPages.ts`.
*   **Vantagem:** Permite criar novas páginas para campanhas de Ads adicionando uma pasta e uma entrada no registry. As rotas são estáticas (pré-renderizáveis), evitando problemas com variantes inválidas.
*   **Cabeçalho utilizado:** `LpMinimalHeader.tsx` (anti-fuga, sem navegação).
*   **URLs ativas:**
    - `/lp/instagram`
    - `/lp/whatsapp`
    - `/lp/google`
    - `/lp/facebook`
    - `/lp/reddit`
    - `/lp/linkedin`
    - `/lp/template-gratis` (Isca Digital - PLG)

### B. Rotas Canônicas (Foco em SEO)
Páginas criadas fisicamente na pasta `app/` para capturar tráfego de pesquisa orgânica no Google com URLs ricas em palavras-chave. Possuem metadados estáticos de SEO fortes (`metadata` com `canonical`, `openGraph`, etc.).

| Rota | Componente Interno | Variante | Cabeçalho |
|------|-------------------|----------|-----------|
| `/curriculo-com-ia` | `LandingPageClient` (local) | N/A (landing completa própria) | `RootHeader` |
| `/curriculo-programador-junior` | `LpPageClient` | `junior` | `LpMinimalHeader` |
| `/curriculo-para-estagio` | `LpPageClient` | `estagio` | `LpMinimalHeader` |
| `/curriculo-ats-gupy` | `LpPageClient` | `gupy` | `LpMinimalHeader` |

> **Nota:** A rota `/curriculo-com-ia` é um caso especial. Ela **não** utiliza o `LpPageClient` nem lê do `landingPagesRegistry`. Possui um componente `LandingPageClient.tsx` próprio com estrutura de seções expandida (14 seções incluindo BeforeAfter, AudienceSection, InterviewConversion, MessageReinforcement, CtaFinal) e usa o `RootHeader` com navegação completa (link para "Modelos").

> **Nota 2:** As variantes de nicho (`estagio`, `junior`, `gupy`) **não possuem** rotas em `/lp/`. Elas existem apenas como rotas canônicas de SEO. O registry `landingPages.ts` contém seus dados para que o `LpPageClient` as renderize corretamente.

---

## 2. Estratégia de Cabeçalhos e Conversão

### `LpMinimalHeader.tsx` — Páginas de Tráfego Pago
Utilizado em todas as páginas `/lp/*` e nas rotas canônicas de nicho (`/curriculo-programador-junior`, `/curriculo-para-estagio`, `/curriculo-ats-gupy`).
*   **Estratégia Anti-Fuga:** A logo do Applin **não direciona para a home**. Ela possui um `onClick` com `e.preventDefault(); window.location.reload();`, funcionando como um "F5". O único botão de saída é o CTA de conversão (`variant="brand"`).
*   **Propagação de UTMs:** O hook `useUtmParams()` constrói a URL do CTA com os parâmetros UTM da página atual, garantindo que o usuário leve as tags até o `/canvas`.
*   **Sem navegação lateral:** Nenhum link para "Modelos", "Preços" ou "Sobre".

### `RootHeader.tsx` — Landing Principal (`/curriculo-com-ia`)
Utilizado na rota canônica principal de SEO.
*   **Comportamento da Logo:** Mesmo padrão F5 (reload ao clicar).
*   **Navegação:** Exibe link para "Modelos".
*   **CTA encapsulado em `<Suspense>`:** O componente `HeaderCTA` usa `useUtmParams()` (que depende de `useSearchParams`), exigindo um boundary `<Suspense>` para não quebrar o build estático do Next.js.
    ```tsx
    <Suspense fallback={<Button variant="brand"><Link href="/canvas">Criar currículo grátis</Link></Button>}>
        <HeaderCTA className="h-10 rounded-xl px-5 font-semibold" />
    </Suspense>
    ```

---

## 3. Componente `LpPageClient` — Renderização Condicional de Seções

O `LpPageClient` (`apps/front/src/components/landing/LpPageClient.tsx`) é o motor que monta as páginas de campanha. Ele:
1.  Recebe a `variant` como prop.
2.  Busca a configuração no `landingPagesRegistry[variant]` (fallback para `google`).
3.  Renderiza **condicionalmente** as seções com base no array `sections` da variante.
4.  Injeta analytics (`trackEvent('visitou_lp_segmentada', { variant, ...utmParams })`).
5.  Adiciona um CTA Final fixo em todas as variantes: "Teste grátis. Pague só se gostar."

**Seções disponíveis:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.

---

## 4. Catálogo de Variantes (Copywriting Completo)

Todas as cópias abaixo estão centralizadas no arquivo fonte `apps/front/src/config/landingPages.ts`. O preço é dinâmico via `MICRO_SAAS_PRICE_LABEL` (atualmente R$ 9,90). Qualquer agente ou copywriter deve utilizar estes textos como base para criar e-mails, anúncios e criativos.

### 📱 Tráfego: Instagram (`/lp/instagram`)
*   **Seções Ativas:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 📲 Viu no Instagram?
*   **Headline:** Seu currículo pode estar travando suas entrevistas.
*   **Subheadline:** Cole a vaga, envie seu currículo e a IA adapta tudo em menos de 3 minutos — com score ATS, palavras-chave e PDF profissional. Grátis para testar.
*   **CTA Principal:** Testar grátis agora
*   **Trust Line:** Preview e análise gratuitos. Pague apenas R$ 9,90 se gostar.
*   **Bullets de Valor:**
    1. Score ATS grátis antes de pagar
    2. Sem cadastro ou senha
    3. PDF + DOCX no seu e-mail

### 💬 Tráfego: WhatsApp (`/lp/whatsapp`)
*   **Seções Ativas:** `comoFunciona`, `analysisPreview`, `value`, `pricing`, `faq`.
*   **Badge:** 💬 Recebeu esse link?
*   **Headline:** Currículo pronto para essa vaga. Sem cadastro.
*   **Subheadline:** Envie seu currículo, cole a descrição da vaga e receba uma versão adaptada em minutos. Veja o resultado antes de pagar qualquer coisa.
*   **CTA Principal:** Adaptar meu currículo
*   **Trust Line:** Grátis para testar. R$ 9,90 para baixar PDF + DOCX.
*   **Bullets de Valor:**
    1. Resultado em menos de 3 minutos
    2. Pague só se gostar do resultado
    3. Sem assinatura ou mensalidade
*   **Nota estratégica:** Sem `socialProof` e `testimonials` — foco direto para conversão rápida em contexto de mensagem pessoal.

### 🎁 Isca Digital (PLG): Template Grátis (`/lp/template-gratis`)
*   **Estratégia:** Product-Led Growth (PLG) para capturar topo de funil com alto volume e custo por lead reduzido.
*   **Mecânica:** O usuário cadastra apenas o e-mail em troca do envio automático do template "Modelo de Currículo ATS" (DOCX).
*   **Conversão Imediata (Upsell):** Após o cadastro, o usuário é redirecionado para a página de obrigado (`/lp/template-gratis-obrigado`) que já realiza o pitch para a ferramenta completa de IA.
*   **E-mail de Marketing (Captura de Lead):** O e-mail disparado pelo Amazon SES via `LeadsService` não possui anexos pesados; ele injeta uma *Presigned URL* segura válida por 7 dias, baixando o modelo estático do S3. No mesmo e-mail, há um botão de conversão (CTA) com UTMs embarcadas apontando para o `/canvas`.
*   **Segurança:** A rota de captura (`POST /leads/capture`) possui `Throttler` (3 requisições por hora por IP) e proteção de Idempotência (bloqueia tentativas repetidas do mesmo e-mail dentro de 24h retornando status 429), impedindo esgotamento de cotas do Amazon SES e *mail-bombing*.

### 🔍 Tráfego: Google (`/lp/google`)
*   **Seções Ativas:** `socialProof`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🎯 Currículo otimizado para ATS
*   **Headline:** Score ATS grátis. Download por R$ 9,90.
*   **Subheadline:** A IA analisa a vaga, identifica palavras-chave críticas e adapta seu currículo para passar na triagem automática (ATS). Veja o score completo antes de pagar.
*   **CTA Principal:** Ver meu Score ATS grátis
*   **Trust Line:** Preview 100% gratuito. Pague R$ 9,90 apenas para baixar.
*   **Bullets de Valor:**
    1. Score ATS com detalhes completos
    2. Pagamento único, sem assinatura
    3. Entrega por e-mail em minutos

### 🛡️ Tráfego: Facebook Ads (`/lp/facebook`)
*   **Seções Ativas:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🔒 Seguro e Garantido
*   **Headline:** Chega de ser ignorado pelo RH. Adapte seu currículo.
*   **Subheadline:** Seu currículo antigo não passa nos robôs modernos. Nossa Inteligência Artificial reescreve seu currículo para a vaga exata que você quer. Pague só se gostar.
*   **CTA Principal:** Refazer meu currículo agora
*   **Trust Line:** Satisfação garantida ou seu dinheiro de volta. Apenas R$ 9,90.
*   **Bullets de Valor:**
    1. Garantia incondicional de 7 dias
    2. Pagamento seguro via Mercado Pago
    3. Sem assinaturas ou surpresas

### 👾 Tráfego: Reddit (`/lp/reddit`)
*   **Seções Ativas:** `comoFunciona`, `analysisPreview`, `value`, `pricing`, `faq`.
*   **Badge:** ⚡ Bypass ATS Bots
*   **Headline:** Otimize seu CV contra sistemas ATS burros.
*   **Subheadline:** Suba o PDF, cole a Job Description e a IA injeta as keywords corretas com o contexto ideal para furar o bloqueio dos ATS. Preview grátis.
*   **CTA Principal:** Hackear meu CV
*   **Trust Line:** No bullshit. Você testa de graça e paga R$ 9,90 no download.
*   **Bullets de Valor:**
    1. Keyword injection automatizada
    2. Preview HTML imediato sem login
    3. Exportação limpa em PDF e DOCX
*   **Nota estratégica:** Sem `socialProof` e `testimonials` — linguagem direta e técnica para o público Reddit.

### 🔵 Tráfego: LinkedIn (`/lp/linkedin`)
*   **Seções Ativas:** `socialProof`, `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🔵 Viu essa vaga no LinkedIn?
*   **Headline:** Você vê vagas incríveis no LinkedIn. Mas o ATS não vê você.
*   **Subheadline:** Cole a vaga que você viu no LinkedIn, envie seu currículo atual e a IA identifica exatamente por que você não está sendo chamado — e reescreve seu CV para passar na triagem automática. Score ATS completo. Grátis para testar.
*   **CTA Principal:** Analisar meu currículo grátis
*   **Trust Line:** Preview e análise gratuitos. Pague apenas R$ 9,90 se quiser o PDF + DOCX profissional.
*   **Bullets de Valor:**
    1. Score ATS detalhado: veja onde seu currículo perde pontos
    2. Reescrita baseada nas keywords da vaga que você viu
    3. Sem assinatura — pagamento único só se decidir baixar

### 🎓 Nicho: Estágio (`/curriculo-para-estagio`)
*   **Seções Ativas:** `socialProof`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🎓 Oportunidade: Estágio
*   **Headline:** Sem experiência? Destaque seu potencial no currículo.
*   **Subheadline:** Nossa IA sabe exatamente como traduzir projetos acadêmicos e habilidades comportamentais na linguagem que o RH procura para vagas de estágio e trainee.
*   **CTA Principal:** Criar currículo de estágio
*   **Trust Line:** Otimize e veja o resultado de graça. Pague apenas R$ 9,90 para baixar.
*   **Bullets de Valor:**
    1. Foco em habilidades e potencial
    2. Realce de projetos da faculdade
    3. Sem necessidade de experiência prévia

### 💻 Nicho: Programador Júnior (`/curriculo-programador-junior`)
*   **Seções Ativas:** `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 💻 Vagas Junior e Pleno
*   **Headline:** O currículo tech perfeito para furar a bolha Junior.
*   **Subheadline:** Destacar as stacks corretas é o que te separa da entrevista técnica. A IA adapta seu perfil exatamente para as exigências da stack da vaga desejada.
*   **CTA Principal:** Otimizar perfil tech
*   **Trust Line:** Veja seu ATS Score gratuitamente. Faça o download por apenas R$ 9,90.
*   **Bullets de Valor:**
    1. Ajuste fino de Hard e Soft Skills
    2. Score ATS detalhado por tecnologia
    3. Formatação aprovada por tech recruiters

### 🎯 Nicho: Gupy (`/curriculo-ats-gupy`)
*   **Seções Ativas:** `dor`, `comoFunciona`, `analysisPreview`, `value`, `testimonials`, `pricing`, `faq`.
*   **Badge:** 🎯 Vagas Gupy / Kenoby
*   **Headline:** Passe na triagem da Gupy sem depender da sorte.
*   **Subheadline:** O segredo da Gupy é o mapeamento exato de palavras-chave. Nossa IA analisa a descrição da vaga e reescreve suas experiências para dar match na inteligência artificial do RH.
*   **CTA Principal:** Aumentar meu Match na Gupy
*   **Trust Line:** Teste o match gratuitamente. Baixe o PDF final por só R$ 9,90.
*   **Bullets de Valor:**
    1. Aumento drástico de Match/Aderência
    2. Injeção inteligente de palavras-chave
    3. Modelo sem formatações que quebram o parser

---

## 5. Resumo Visual — Mapa de Variantes

| Variante | Rota(s) | Seções (qtd) | Público-Alvo |
|----------|---------|:------------:|--------------|
| `instagram` | `/lp/instagram` | 8 | Tráfego de stories/bio |
| `whatsapp` | `/lp/whatsapp` | 5 | Mensagem direta/grupos |
| `google` | `/lp/google` | 7 | Tráfego pago Google Ads |
| `facebook` | `/lp/facebook` | 8 | Tráfego Meta Ads |
| `reddit` | `/lp/reddit` | 5 | Devs e comunidades tech |
| `linkedin` | `/lp/linkedin` | 8 | Profissionais no LinkedIn |
| `estagio` | `/curriculo-para-estagio` | 7 | Universitários sem XP |
| `junior` | `/curriculo-programador-junior` | 7 | Devs iniciantes |
| `gupy` | `/curriculo-ats-gupy` | 7 | Candidatos a vagas Gupy/Kenoby |
| *(landing completa)* | `/curriculo-com-ia` | 14 | SEO orgânico genérico |

---

> [!TIP]
> Qualquer futura alteração nas copies acima deve ser refletida primariamente no código TypeScript `landingPages.ts` para ser renderizada nas páginas correspondentes de forma automática.
