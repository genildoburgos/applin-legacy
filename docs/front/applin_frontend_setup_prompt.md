# APPLIN — Prompt Inicial para Criação do Frontend

> **Este prompt deve ser usado por um agente de código para criar e configurar do zero todo o projeto frontend do Applin.** Siga cada etapa na ordem. Não pule nenhuma instalação ou configuração.
> 
> **GOVERNANÇA (ATENÇÃO):** Este arquivo serve como um PANORAMA GLOBAL rápido. Ele **NÃO SUBSTITUI** as regras da Spec Oficial, nem do Skeleton de Copy. Caso existam os prompts incrementais (01 a 04), eles são mais atualizados para a execução assistida passo a passo.
> **REGRA DE OURO (IDEMPOTÊNCIA):** Se você for atualizar um projeto pré-existente, **NUNCA sobrescreva arquivos corretos, NUNCA recrie a estrutura inteira e corrobore apenas as alterações estritamente necessárias**. Complete apenas o faltante. Corrija apenas os trechos que divergirem da Especificação Principal. Nunca apague arquivos ou os recrie do zero para corrigir pontualmente.

---

## 1. Sobre o Projeto

- **Nome:** Applin
- **URL de produção:** applin.com.br
- **Tipo:** SaaS B2C — Pay-per-use
- **Descrição:** Plataforma de otimização de currículos com IA (Google Gemini) para superar sistemas ATS (Applicant Tracking Systems). O usuário cola seu currículo, informa a vaga desejada, e a IA reescreve e estrutura o conteúdo em um PDF profissional, 100% legível por robôs de recrutamento.

---

## 2. Stack Obrigatória

> **Não substitua nenhuma tecnologia listada abaixo.**

| Categoria               | Tecnologia                          | Versão / Nota                     |
|--------------------------|--------------------------------------|-----------------------------------|
| Framework                | **Next.js**                         | 14+ com App Router               |
| Linguagem                | **TypeScript**                      | Strict mode                       |
| Estilização              | **Tailwind CSS**                    | Última versão estável             |
| Componentes UI           | **shadcn/ui**                       | Instalar via CLI                  |
| Gerenciamento de estado  | **Zustand**                         | —                                 |
| Formulários              | **React Hook Form** + **Zod**      | Validação com Zod                 |
| HTTP Client              | **Axios**                           | Com interceptors de autenticação  |
| PDF Preview              | **react-pdf** ou `<iframe>` nativo  | Para exibir PDF retornado pela API|
| Animações                | **Framer Motion**                   | Apenas onde especificado          |
| Ícones                   | **Lucide React**                    | —                                 |
| Fonte                    | **Inter** (Google Fonts)            | Aplicar globalmente               |

---

## 3. Criação do Projeto

### 3.1 Inicializar Next.js com TypeScript e Tailwind

```bash
npx -y create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --use-npm
```

### 3.2 Instalar shadcn/ui

```bash
npx -y shadcn@latest init
```

Quando solicitado, configurar:
- Style: **Default**
- Base color: **Slate**
- CSS variables: **Yes**

Instalar componentes necessários:

```bash
npx -y shadcn@latest add accordion button card input label textarea badge tooltip dialog sheet separator
```

### 3.3 Instalar dependências adicionais

```bash
npm install zustand axios react-hook-form @hookform/resolvers zod framer-motion lucide-react react-pdf
```

### 3.4 Configurar fonte Inter (Google Fonts)

No arquivo `app/layout.tsx`, importar e aplicar a fonte Inter globalmente:

```typescript
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

// Aplicar no <body className={inter.className}>
```

---

## 4. Variáveis de Ambiente

Criar arquivo `.env.local`:

```env
NEXT_PUBLIC_API_URL=https://api.applin.com.br
NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY=...
```

---

## 5. Design System — Configuração do Tailwind

### 5.1 Cores customizadas no `tailwind.config.ts`

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  // ... demais configurações geradas pelo shadcn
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

Criar a seguinte estrutura de diretórios:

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
  /ui/                         # Componentes shadcn/ui gerados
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
    LoadingSpinner.tsx
    ErrorBanner.tsx
    SuccessBanner.tsx
/store
  /authStore.ts                # Estado exclusivo de autenticação (Zustand)
  /geracaoStore.ts             # Estado do fluxo de geração
/services                      # Camada de requisições isoladas para os módulos
  /auth.service.ts
  /curriculo.service.ts
  /pagamento.service.ts
/lib
  /api.ts                      # Apenas instância Axios configurada
  /validators.ts               # Schemas Zod
/types
  /index.ts                    # Types e interfaces globais
/hooks
  /useAuth.ts
  /useCreditos.ts
```

---

## 7. Configuração do Axios (`lib/api.ts`)

```typescript
import axios from 'axios'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  }
})

// Interceptor: adicionar token JWT em todas as requisições
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('applin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor: tratar 401 globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // AVISO TÉCNICO: Dependências de window só podem ocorrer explicitamente client-side
    // Se o código rodar no server-side Next.js, isso vai quebrar sem proteção!
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('applin_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
```

---

## 8. Types Globais (`types/index.ts`)

```typescript
export interface User {
  id: string
  nome: string
  email: string
  creditos: number
  gratuito_usado: boolean
}

export interface DraftData {
  resumo: string
  experiencias: Experiencia[]
  formacao: Formacao[]
  habilidades: string[]
  idiomas: IdiomaItem[]
}

export interface Experiencia {
  cargo: string
  empresa: string
  periodo: string
  descricao: string
}

export interface Formacao {
  curso: string
  instituicao: string
  periodo: string
}

export interface IdiomaItem {
  idioma: string
  nivel: string
}

export interface PostGerarBody {
  curriculo_texto: string
  descricao_vaga: string
  modelo: 'harvard' | 'linkedin' | 'minimalista' | 'profissional' | 'moderno'
  idioma: 'pt' | 'en' | 'es'
}

export interface PostPdfBody {
  draft: DraftData
  modelo: string
  idioma: string
}
```

---

## 9. Stores Zustand

### `store/authStore.ts`

```typescript
import { create } from 'zustand'
import { User } from '@/types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  creditos: number
  gratuitoUsado: boolean
  setUser: (user: User, token: string) => void
  logout: () => void
  updateCreditos: (creditos: number) => void
  setGratuitoUsado: () => void
}
```

### `store/geracaoStore.ts`

```typescript
import { create } from 'zustand'
import { DraftData } from '@/types'

interface GeracaoState {
  etapa: 1 | 2 | 3
  curriculoTexto: string
  descricaoVaga: string
  modeloSelecionado: string
  idiomaSelecionado: string
  draftData: DraftData | null
  pdfBlob: Blob | null
  setEtapa: (etapa: number) => void
  setInputs: (dados: Partial<GeracaoState>) => void
  setDraft: (draft: DraftData) => void
  setPdf: (blob: Blob) => void
  reset: () => void
}
```

---

## 10. Endpoints da API (Contratos Esperados)

```
POST /auth/register    → { token: string, user: User }
POST /auth/login       → { token: string, user: User }
GET  /auth/me          → User

GET  /user/credits     → { creditos: number, gratuito_usado: boolean }
POST /curriculo/gerar  → { draft: DraftData }
POST /curriculo/pdf    → Blob (PDF file)

POST /pagamento/iniciar → { checkout_url: string }
POST /pagamento/webhook → (chamado pelo Mercado Pago)
```

---

## 11. Responsividade — Breakpoints

| Breakpoint | Largura | Uso                        |
|------------|---------|----------------------------|
| `sm`       | 640px   | Tablet pequeno             |
| `md`       | 768px   | Tablet — 2 colunas         |
| `lg`       | 1024px  | Desktop — layout completo  |
| `xl`       | 1280px  | Desktop largo              |

**Regras:**
- Mobile-first: estilos base para mobile, classes responsivas para telas maiores
- Header: hambúrguer em mobile, menu completo em `lg:`
- Grids de modelos: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`
- Grids de preços: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`
- Split screens (login/cadastro): coluna visual escondida em mobile (`hidden lg:flex`)

---

## 12. Acessibilidade

- Todos os botões com `aria-label` descritivo
- Imagens com `alt` text relevante
- Inputs com `id` e `htmlFor` correspondentes
- Focus visible: `focus-visible:ring-2 focus-visible:ring-brand-blue`
- Contraste mínimo WCAG AA
- Accordion do FAQ com `aria-expanded` e `aria-controls`
- Loading states com `aria-busy="true"`
- Erros de formulário com `aria-live="polite"`
- Navegação por teclado funcional em todos os fluxos

---

## 13. Rotas e Proteção

| Rota              | Tipo       | Proteção                          |
|-------------------|------------|-----------------------------------|
| `/`               | Pública    | Nenhuma                          |
| `/login`          | Pública    | Redirecionar para `/gerar` se já autenticado |
| `/cadastro`       | Pública    | Redirecionar para `/gerar` se já autenticado |
| `/gerar`          | Protegida  | Redirecionar para `/login` se não autenticado |
| `/planos`         | Protegida  | Redirecionar para `/login` se não autenticado |
| `/planos/sucesso` | Protegida  | Callback pós-pagamento            |

**Persistência de sessão:** Token JWT em `localStorage` (chave: `applin_token`). Ao iniciar, validar via `GET /auth/me`. Token inválido → limpar store → redirecionar `/login`.

---

## 14. Páginas a Implementar (5 páginas)

1. **Landing Page** (`/`) — Página de vendas com 10 seções (ver `applin_sales_page_skeleton.md`)
2. **Login** (`/login`) — Formulário de login com split screen
3. **Cadastro** (`/cadastro`) — Formulário de cadastro com split screen
4. **Geração** (`/gerar`) — Fluxo de 3 etapas: Entrada → Revisão (Draft) → Download
5. **Planos e Pagamento** (`/planos`) — Cards de planos + integração Mercado Pago

---

## 15. Checklist de Execução

Execute nesta ordem:

- [ ] Criar projeto Next.js 14 com TypeScript e Tailwind
- [ ] Instalar e configurar shadcn/ui
- [ ] Instalar dependências: zustand, axios, react-hook-form, zod, framer-motion, lucide-react, react-pdf
- [ ] Configurar Design System (cores e tipografia em `tailwind.config.ts`)
- [ ] Configurar fonte Inter globalmente
- [ ] Criar `lib/api.ts` com instância Axios
- [ ] Criar `types/index.ts` com interfaces globais
- [ ] Criar stores Zustand (`authStore`, `geracaoStore`)
- [ ] Criar schemas Zod em `lib/validators.ts`
- [ ] Criar componentes globais (LoadingSpinner, ErrorBanner, SuccessBanner, CreditoBadge, ProtectedRoute)
- [ ] Implementar Header e Footer
- [ ] Implementar Landing Page (10 seções)
- [ ] Implementar Página de Cadastro
- [ ] Implementar Página de Login
- [ ] Implementar Página de Geração (3 etapas)
- [ ] Implementar Página de Planos
- [ ] Implementar proteção de rotas
- [ ] Testar fluxo completo
- [ ] Validar responsividade
- [ ] Validar acessibilidade

---

*Applin — applin.com.br — Prompt de Setup Frontend v1.0 — Abril 2026*
*Documento pronto para ser usado como prompt inicial por um agente de código.*
