# Guia de Componentes e Fluxo da Landing Page (Applin)

Este guia fornece o contexto detalhado do código-fonte para a página principal (`LandingPageClient`) e todos os componentes de seção secundários. Ele mapeia as interfaces TypeScript, propriedades, hooks utilizados, e o fluxo de renderização.

---

## 1. Fluxo Principal da Página

O orquestrador inicial é o [`LandingPageClient.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/app/(pt)/curriculo-com-ia/LandingPageClient.tsx).

### 1.1 `LandingPageClientProps`
```typescript
interface LandingPageClientProps {
  pageIntent?: 'home' | 'organic';
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  ctaHelper?: string;
  children?: React.ReactNode;
}
```

### 1.2 Mecânica de Renderização
1. **Decisão de Intenção (`pageIntent`):**
   * Se for `home`, o título padrão é `"home.hero.title"` e o subtítulo é `"home.hero.subtitle"`. O orquestrador usa a lista de seções reduzida `HOME_LANDING_SECTIONS`.
   * Se for `organic`, renderiza o título `"hero.title"` e `"hero.titleHighlight"`. O orquestrador usa a lista de seções completa `MAIN_LANDING_SECTIONS`.
2. **Teste A/B de Layout:**
   * Uma variável de estado `layoutVariant` (`'A' | 'B'`) é gerada via randomização de forma única no cliente (`useEffect`) e salva no `localStorage` como `landing_layout_variant`.
   * Esse valor é repassado ao `LpSectionsRenderer` que altera layouts de seção.
3. **Componentes Layout Globais:**
   * [`RootHeader`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/layout/RootHeader.tsx): Cabeçalho global com menu de navegação e botões de idioma.
   * [`Footer`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/layout/Footer.tsx): Rodapé institucional com links de termos, privacidade, contato e política de reembolso.

---

## 2. Seções e Componentes da Landing Page

### 2.1 `LpSectionsRenderer`
* **Localização:** [`LpSectionsRenderer.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/LpSectionsRenderer.tsx)
* **Interface de Props:**
  ```typescript
  export interface LpSectionsRendererProps {
    sections: LpSection[];
    variant?: string;
    layoutVariant?: 'A' | 'B';
    isLeadCapture?: boolean;
    children?: React.ReactNode;
  }
  ```
* **Mecânica:**
  * Se `layoutVariant === 'B'` e a página possuir `dor` e `comoFunciona`, ela reordena via CSS `flex col` e propriedades de `order-` para mostrar o fluxo de etapas (`comoFunciona`) *antes* de apresentar as dores (`dor`).
  * Em outros layouts, segue a ordem padrão da lista de seções.

---

### 2.2 `HeroSection`
* **Localização:** [`HeroSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/HeroSection.tsx)
* **Interface de Props:**
  ```typescript
  interface HeroSectionProps {
    variant: "A" | "B";
    landingVersion: string;
    title?: React.ReactNode | string;
    subtitle?: React.ReactNode;
    ctaHelper?: string;
    ctaLabel?: string;
    subCta?: string;
    secondaryLink?: { label: string; href: string };
  }
  ```
* **Detalhamento de Código:**
  * Usa o hook `useReducedMotion` do `framer-motion` para evitar transições pesadas em dispositivos que solicitem redução de movimento.
  * Usa o hook `useUtmParams` para obter o link do canvas adaptado (`buildCanvasUrl()`) contendo os parâmetros de campanha de UTM.
  * Exibe um formulário simplificado de upload na área lateral em conjunto com cards mockados de nota de compatibilidade ATS de currículo (exibindo a transição do currículo subido até a análise do score).

---

### 2.3 `SocialProofBar`
* **Localização:** [`SocialProofBar.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/SocialProofBar.tsx)
* **Interface de Props:** Não recebe props (`React.FC`).
* **Detalhamento de Código:**
  * Carrega a lista de plataformas da constante `socialProofContent.platforms` em [`config.ts`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/config.ts): `["Gupy", "LinkedIn", "Kenoby", "Catho", "Infojobs", "Vagas.com"]`.
  * Tradução obtida de `socialProof.label`.

---

### 2.4 `DorSection`
* **Localização:** [`DorSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/DorSection.tsx)
* **Interface de Props:**
  ```typescript
  interface DorSectionProps {
    variant?: string;
  }
  ```
* **Detalhamento de Código:**
  * Determina o conjunto de textos baseado no parâmetro `variant` (por exemplo: se for `google`, `facebook`, `linkedin`, etc., usa a copy customizada para anúncios daquela origem em `dorVariants[variant]`).
  * Mapeia 3 ícones da biblioteca `lucide-react`: `Briefcase`, `ScanSearch`, e `Timer`.
  * Renderização em cards animados usando `framer-motion` com efeito de hover que desloca verticalmente o card (`whileHover={{ y: -4 }}`).

---

### 2.5 `ComoFuncionaSection`
* **Localização:** [`ComoFuncionaSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/ComoFuncionaSection.tsx)
* **Interface de Props:**
  ```typescript
  export interface ComoFuncionaSectionProps {
    steps?: {
      number: string;
      title: string;
      description: string;
    }[];
  }
  ```
* **Detalhamento de Código:**
  * Renders os 4 passos do fluxograma com animações de entrada sequenciadas (staggering) via Framer Motion.
  * Inclui uma área de animação iterativa na lateral (um simulador visual do Parser da IA extraindo informações de currículo em tempo real).

---

### 2.6 `ImprovementsSection`
* **Localização:** [`ImprovementsSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/ImprovementsSection.tsx)
* **Interface de Props:** Não recebe props (`React.FC`).
* **Detalhamento de Código:**
  * Mapeia os recursos e diferenciais técnicos do otimizador: Design de Layout, IA Google Gemini, Tempo de processamento, Nota ATS e Blindagem contra detecção de IA.
  * O card de "Compatibilidade ATS" exibe um minicomponente interno mostrando a variação de Score de compatibilidade de `32%` para `84%`.
  * Possui botão final de redirecionamento para o Canvas.

---

### 2.7 `AudienceSection`
* **Localização:** [`AudienceSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/AudienceSection.tsx)
* **Interface de Props:** Não recebe props (`React.FC`).
* **Detalhamento de Código:**
  * Divide o público em 3 perfis: Estudantes/Juniores (`GraduationCap`), Primeiro Emprego (`Rocket`) e Transição de Carreira (`ArrowRightLeft`).
  * Utiliza `containerVariants` e `itemVariants` do Framer Motion para animar a entrada dos cards a partir do viewport (`whileInView="visible"`, `viewport={{ once: true }}`).

---

### 2.8 `BeforeAfterComparison`
* **Localização:** [`BeforeAfterComparison.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/BeforeAfterComparison.tsx)
* **Interface de Props:** Não recebe props.
* **Detalhamento de Código:**
  * Exibe um comparativo lado a lado de bullets de experiência profissional.
  * Coluna esquerda (Antes): Estilo vermelho desbotado, texto genérico e sem métricas.
  * Coluna direita (Depois): Estilo verde vibrante, texto reescrito com verbos de ação e números de impacto (SLA, metas, volume).

---

### 2.9 `InterviewConversionSection`
* **Localização:** [`InterviewConversionSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/InterviewConversionSection.tsx)
* **Interface de Props:** Não recebe props.
* **Detalhamento de Código:**
  * Exibe argumentos de valor na coluna da esquerda usando ícones `CheckCircle`.
  * Renderiza na coluna da direita 2 cartões de gráficos estatísticos animados com SVG puro.
  * Gráfico 1: "Visualizações por Recrutadores" (Curva crescente SVG com pontos e tendência).
  * Gráfico 2: "Entrevistas Agendadas" (Curva crescente SVG demonstrando crescimento ao longo de 6 semanas).

---

### 2.10 `TestimonialsSection`
* **Localização:** [`Testimonials.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/Testimonials.tsx)
* **Interface de Props:**
  ```typescript
  interface TestimonialsSectionProps {
    variant?: string;
  }
  ```
* **Detalhamento de Código:**
  * Renderiza o depoimento em destaque utilizando o componente interno `FeaturedTestimonialCard`.
  * Filtra e reordena dinamicamente a lista de depoimentos no grid baseada no parâmetro `variant` recebido (Ex: se a origem de tráfego for `estagio`, coloca os relatos estudantis no topo; se for `tech`, prioriza depoimentos de engenheiros e desenvolvedores).

---

### 2.11 `PricingSection`
* **Localização:** [`PricingSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/PricingSection.tsx)
* **Interface de Props:** Não recebe props.
* **Detalhamento de Código:**
  * Composto por dois cards principais lado a lado: "Etapa 1 — Gratuito" (teste de nota ATS e preview) e "Etapa 2 — Download Completo" (liberação dos arquivos PDF e Word DOCX).
  * O preço padrão de BRL 19,00 é injetado via constante `MICRO_SAAS_PRICE_LABEL` vinda do helper de faturamento [`src/lib/billing.ts`](file:///home/genildo/Área de trabalho/applin/apps/front/src/lib/billing.ts).

---

### 2.12 `MessageReinforcementSection`
* **Localização:** [`MessageReinforcementSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/MessageReinforcementSection.tsx)
* **Interface de Props:** Não recebe props.
* **Detalhamento de Código:**
  * Componente interativo contendo um checklist de validação.
  * Quando o usuário clica para marcar os itens pendentes do seu currículo atual, a barra de progresso avança. Ao completar, altera a mensagem encorajando-o a clicar no botão de CTA final.

---

### 2.13 `FaqSection`
* **Localização:** [`FaqSection.tsx`](file:///home/genildo/Área de trabalho/applin/apps/front/src/components/landing/FaqSection.tsx)
* **Interface de Props:**
  ```typescript
  interface FaqSectionProps {
    variant?: string;
  }
  ```
* **Detalhamento de Código:**
  * Utiliza o componente Accordion do Radix UI (`@radix-ui/react-accordion`) para criar efeito colapsável.
  * Mapeia a lista de perguntas numéricas fixas `[1, 7, 11, 8, 9, 4, 3, 2, 12]` de `faq.qN` e `faq.aN` em `pt.json` para exibir as dúvidas mais persuasivas primeiro (Garantias, reembolso, formato, compatibilidade).
