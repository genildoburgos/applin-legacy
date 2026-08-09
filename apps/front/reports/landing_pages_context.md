# Guia de Contexto Técnico: Landing Pages (Applin)

Este guia descreve a arquitetura, o fluxo de renderização, os componentes e a localização dos arquivos de copy das Landing Pages no frontend do Applin (`apps/front`). Use-o como instruções de contexto para agentes de IA ou engenheiros de software trabalhando no projeto.

---

## 1. Rotas e Pontos de Entrada

A estrutura de roteamento utiliza o **Next.js App Router**. As páginas principais e orgânicas estão agrupadas pela linguagem na pasta `apps/front/src/app/(pt)/`:

* **Página Inicial (`/`):** [`page.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/app/(pt)/page.tsx)
  * Renderiza o [`LandingPageClient`](file:///home/genildo/Área de trabalho/applin/apps/front/src/app/(pt)/curriculo-com-ia/LandingPageClient.tsx) com a propriedade `pageIntent="home"`.
* **Página Nicho Orgânico (`/curriculo-com-ia`):** [`page.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/app/(pt)/curriculo-com-ia/page.tsx)
  * Renderiza o [`LandingPageClient`](file:///home/genildo/Área de trabalho/applin/apps/front/src/app/(pt)/curriculo-com-ia/LandingPageClient.tsx) com a propriedade `pageIntent="organic"`.

---

## 2. Fluxo de Renderização e Componente Principal

O arquivo central que gerencia as seções e testes A/B de layout é o [`LandingPageClient.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/app/(pt)/curriculo-com-ia/LandingPageClient.tsx).

### 2.1 Teste A/B de Layout
No carregamento do lado do cliente, o componente seleciona aleatoriamente e persiste uma variante de layout (`A` ou `B`) no `localStorage` sob a chave `landing_layout_variant`.

### 2.2 Lista de Seções
As seções exibidas variam conforme a intenção da página:

* **Home (`HOME_LANDING_SECTIONS`):**
  1. `dor` (Problema)
  2. `comoFunciona` (Passo a passo)
  3. `audience` (Público-alvo)
  4. `beforeAfter` (Antes e Depois)
  5. `pricing` (Preços/Planos)
  6. `faq` (Perguntas Frequentes)

* **Orgânica (`MAIN_LANDING_SECTIONS`):**
  1. `socialProof` (Barra de logos de ATS)
  2. `dor`
  3. `comoFunciona`
  4. `improvements` (Vantagens/Diferenciais)
  5. `audience`
  6. `beforeAfter`
  7. `metrics` (Gráficos/Métricas de sucesso)
  8. `testimonials` (Depoimentos)
  9. `pricing`
  10. `checklist` (Checklist de validação)
  11. `faq`

---

## 3. Orquestrador e Catálogo de Componentes

O orquestrador responsável por renderizar cada bloco é o [`LpSectionsRenderer.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/LpSectionsRenderer.tsx). Todos os componentes individuais estão localizados no diretório [`src/components/landing/`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing).

### Tabela de Componentes

| Seção | Componente | Arquivo | Finalidade |
| :--- | :--- | :--- | :--- |
| **Hero** | `HeroSection` | [`HeroSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/HeroSection.tsx) | Primeira dobra da página (título, subtítulo, botão principal, preview). |
| **Social Proof** | `SocialProofBar` | [`SocialProofBar.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/SocialProofBar.tsx) | Barra horizontal com logos dos principais ATS do mercado (Gupy, LinkedIn, Kenoby). |
| **Dor** | `DorSection` | [`DorSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/DorSection.tsx) | Exibe 3 cards de problemas (bloqueios do robô de RH, filtro de 6s, currículo genérico). |
| **Como Funciona** | `ComoFuncionaSection` | [`ComoFuncionaSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/ComoFuncionaSection.tsx) | Demonstra o fluxo de 4 passos com animações mockadas do currículo antigo ao otimizado. |
| **Melhorias** | `ImprovementsSection` | [`ImprovementsSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/ImprovementsSection.tsx) | Apresenta os diferenciais técnicos do otimizador Applin (Ex: integração com Google Gemini). |
| **Público Alvo** | `AudienceSection` | [`AudienceSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/AudienceSection.tsx) | Direciona a copy para estudantes, primeiro emprego e transição de carreira. |
| **Antes/Depois** | `BeforeAfterComparison` | [`BeforeAfterComparison.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/BeforeAfterComparison.tsx) | Comparativo interativo mostrando uma experiência profissional antes e depois de ser reescrita. |
| **Métricas** | `InterviewConversionSection` | [`InterviewConversionSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/InterviewConversionSection.tsx) | Gráficos SVG animados demonstrando aumento de visualizações por recrutadores e convites. |
| **Depoimentos** | `TestimonialsSection` | [`Testimonials.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/Testimonials.tsx) | Grid de avaliações de usuários e um card em destaque (Genildo Burgos). |
| **Preços** | `PricingSection` | [`PricingSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/PricingSection.tsx) | Tabela comparativa do Plano Grátis (Etapa 1) vs. Liberação do PDF/DOCX (Etapa 2). |
| **Checklist** | `MessageReinforcementSection` | [`MessageReinforcementSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/MessageReinforcementSection.tsx) | Checklist interativo que ajuda o usuário a perceber a necessidade de adaptar seu currículo. |
| **FAQ** | `FaqSection` | [`FaqSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/FaqSection.tsx) | Accordion de perguntas frequentes utilizando `@radix-ui/react-accordion`. |

---

## 4. Gestão de Textos, Copywriting e Idiomas

### 4.1 O Arquivo Principal de Idioma (JSON)
O Applin é internacionalizado. A fonte da verdade de todos os textos em português é:
👉 **[`pt.json`](file:///home/genildo/Área de trabalho/applin/apps/front/src/i18n/locales/pt.json)**

Toda a tradução e copy das seções segue chaves lógicas estruturadas no JSON (Ex: `hero.title`, `dor.default.pains.0.title`, `faq.q1`).

### 4.2 Arquivo de Configuração e Fallback
Variáveis de configuração do landing page, ordenação e cópias default alternativas para tráfego pago (Ex: variants para tráfego do `facebook`, `instagram`, `linkedin`, `google`) estão estruturadas em:
👉 **[`config.ts`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/config.ts)**

Os componentes importam deste arquivo seus textos padrão, os quais são mesclados com a tradução dinâmica se o usuário estiver em outro idioma.

---

## 5. Elementos de Marca (Branding)

* **Logotipo Principal:** [`Logo.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/brand/Logo.tsx)
  * Foi simplificado para remover o subtítulo de traduções (Ex: *currículo com IA*) e focar exclusivamente no nome institucional **applin** com dimensões de viewBox ajustadas para `132 40` para evitar layout shifts.
* **Cores e Estilos Globais:**
  * O design system está baseado no Tailwind CSS e declarados em [`globals.css`](file:///home/genildo/Área de trabalho/applin/apps/front/src/app/globals.css).
  * A cor do logotipo é regida pela variável de marca `--logo-mark` (amarelo/dourado).
