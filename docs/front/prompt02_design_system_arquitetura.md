# APPLIN — Prompt 02: Design System e Arquitetura de Pastas

> **Instruções para o agente de código:** Este é o **Passo 2** para a criação do frontend do Applin. Aqui vamos configurar toda a identidade visual e criar a estrutura de diretórios do projeto.
> **REGRA DE IDEMPOTÊNCIA:** Antes de criar pastas ou arquivos, verifique o que já existe. Se a estrutura já existir: NÃO recrie. NÃO sobrescreva código já preenchido e correto. NÃO duplique estruturas. Corrija apenas o que divergir pontualmente da especificação principal.

---

## 5. Design System — Configuração do Tailwind

### 5.1 Cores customizadas no `tailwind.config.ts`

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  // ... manter as diretivas content geradas pelo shadcn
  theme: {
    extend: {
      colors: {
        // Primárias
        'brand-dark': '#0F2D6B',
        'brand-blue': '#1A56DB',
        'brand-light': '#EBF2FF',
        // Semânticas
        'success-bg': '#D1FAE5',
        'success-text': '#065F46',
        'warning-bg': '#FEF3C7',
        'warning-text': '#92400E',
        'error-bg': '#FEE2E2',
        'error-text': '#991B1B',
        'info-bg': '#EDE9FE',
        'info-text': '#5B21B6',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
};

export default config;
```

### 5.2 Tipografia — Referência

| Elemento                  | Tamanho | Peso      | Cor         |
|---------------------------|---------|-----------|-------------|
| H1 (Hero título)          | 48px    | bold      | gray-900    |
| H2 (Seção título)         | 30px    | bold      | brand-dark  |
| H3 (Card título)          | 20px    | semibold  | brand-dark  |
| Body                      | 16px    | regular   | gray-700    |
| Caption/Label             | 14px    | regular   | gray-500    |

### 5.3 Padrões de Componentes

**Espaçamento:** Seções com `py-20` vertical. Cards com `p-6`. Inputs com `p-3`.

**Bordas e Sombras:**

| Elemento        | Classe Tailwind                                   |
|-----------------|---------------------------------------------------|
| Card normal     | `rounded-xl shadow-sm border border-gray-200`     |
| Card destaque   | `rounded-xl shadow-lg border-2 border-brand-blue` |
| Botões          | `rounded-lg`                                      |
| Inputs          | `rounded-lg border border-gray-300 focus:border-brand-blue` |

**Botões:**

| Tipo        | Classes                                                                      |
|-------------|------------------------------------------------------------------------------|
| Primário    | `bg-brand-blue text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors` |
| Secundário  | `border-2 border-brand-blue text-brand-blue font-semibold px-6 py-3 rounded-lg hover:bg-brand-light transition-colors` |
| Ghost       | `text-brand-blue font-medium underline-offset-2 hover:underline`            |
| Destrutivo  | `bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700`               |
| Disabled    | `opacity-50 cursor-not-allowed pointer-events-none`                          |

---

## 6. Estrutura de Pastas

No diretório raiz do projeto, crie a seguinte estrutura de pastas e arquivos base (apenas crie os arquivos vazios/básicos para arquitetar o projeto):

```
/app
  /layout.tsx                  # Layout raiz com providers globais
  /page.tsx                    # Landing Page
  /login/page.tsx
  /cadastro/page.tsx
  /gerar/page.tsx              # Página de Geração (rota protegida)
  /planos/page.tsx             # Página de Planos (rota protegida)
  /planos/sucesso/page.tsx     # Callback pós-pagamento Mercado Pago
/components
  /ui/                         # (componentes shadcn já gerados)
  /layout/
    Header.tsx
    Footer.tsx
  /landing/
    HeroSection.tsx
    DorSection.tsx
    ComoFuncionaSection.tsx
    ModelosSection.tsx
    IdiomasSection.tsx
    PrecosSection.tsx
    ProvaSection.tsx
    FaqSection.tsx
    CtaFinalSection.tsx
  /gerar/
    InputStep.tsx
    DraftStep.tsx
    DownloadStep.tsx
    ModelCard.tsx
    CreditoBadge.tsx
  /shared/
    LoadingSpinner.tsx
    ErrorBanner.tsx
    SuccessBanner.tsx
/store
  authStore.ts                 # Estado exclusivo de autenticação (Zustand)
  geracaoStore.ts              # Estado do fluxo de geração
/services                      # Camada de requisições isoladas para os módulos
  auth.service.ts
  curriculo.service.ts
  pagamento.service.ts
/lib
  api.ts                       # Apenas instância Axios configurada
  validators.ts                # Schemas Zod
/types
  index.ts                     # Types e interfaces globais
/hooks
  useAuth.ts
  useCreditos.ts
```

---
> **Ao finalizar este prompt, informe que está pronto para o "Prompt 03: Configurações Globais (Axios e Types)".**
