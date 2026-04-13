# APPLIN — Prompt 04: Estado Global, Rotas e Checklist Final

> **Instruções para o agente de código:** Este é o **Passo 4** (o último) para a criação do frontend do Applin. Aqui definiremos os stores de estado (Zustand), contratos da API e regras de proteção de rotas, além do checklist de desenvolvimento.
> **REGRA DE IDEMPOTÊNCIA:** Verifique se as rotas e os stores já existem. NÃO sobrescreva. Ajuste ou complete apenas as lacunas (exemplo: adicione estados no Zustand sem duplicar ou deletar os anteriores já válidos). Lembre-se: a especificação e copy moram na `applin_frontend_spec.md` e `applin_sales_page_skeleton.md`, **não** invente novas regras de negócios no código de implementação.

---

## 9. Stores Zustand

Crie dois arquivos na pasta `store/` para gerenciar estado de forma global.

### `store/authStore.ts`

```typescript
import { create } from 'zustand'
import { User } from '@/types'

export interface AuthState {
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

export interface GeracaoState {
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

A nível informativo, estes são os endpoints que a API fornecerá ao frontend. Baseie suas requisições neles na hora de implementar hooks:

```
// Autenticação
POST /auth/register    → { token: string, user: User }
POST /auth/login       → { token: string, user: User }
GET  /auth/me          → User

// Funcionalidades (requer Bearer token)
GET  /user/credits     → { creditos: number, gratuito_usado: boolean }
POST /curriculo/gerar  → { draft: DraftData }
POST /curriculo/pdf    → Blob (PDF file)

// Pagamento (requer Bearer token)
POST /pagamento/iniciar → { checkout_url: string }  // Link do Mercado Pago
```

---

## 11. Rotas e Proteção

O projeto terá as seguintes rotas mapeadas. Siga essas regras no Next.js (você pode criar um Provider ou HOC / Middleware para checar o token em rotas protegidas).

| Rota              | Tipo       | Proteção                          |
|-------------------|------------|-----------------------------------|
| `/`               | Pública    | Nenhuma                          |
| `/login`          | Pública    | Redirecionar para `/gerar` se já autenticado |
| `/cadastro`       | Pública    | Redirecionar para `/gerar` se já autenticado |
| `/gerar`          | Protegida  | Redirecionar para `/login` se não autenticado |
| `/planos`         | Protegida  | Redirecionar para `/login` se não autenticado |
| `/planos/sucesso` | Protegida  | Callback pós-pagamento            |

**Resumo da Lógica de Sessão:** Ao iniciar o app (App ou Layout persistente), verifique se o token existe. Se existir, chame `GET /auth/me` para repovoar o `authStore`. Mantenha um estado de loading global enquanto verifica isso.

---

## 12. Páginas a Implementar (Opcional, apenas visibilidade)

Você será responsável por implementar as 5 páginas principais usando Tailwind e shadcn/ui.
**ATENÇÃO:** O copy, layout e regras de negócio de cada página devem vir da consulta à Spec Principal e ao Skeleton Oficial da Landing Page. **Consulte-os! (referencie, não deduza)**.

1. **Landing Page** (`/app/page.tsx`) (Baseada no `applin_sales_page_skeleton.md`)
2. **Login** (`/app/login/page.tsx`)
3. **Cadastro** (`/app/cadastro/page.tsx`)
4. **Geração** (`/app/gerar/page.tsx` com 3 sub-etapas, orientada pelas Stores e APIs de Services)
5. **Planos e Pagamento** (`/app/planos/page.tsx` + `/app/planos/sucesso/page.tsx`)

---

## 13. Responsividade e Acessibilidade

**Mobile-First Setup:** 
Aplique classes para mobile por padrão. Use os prefixos nativos `sm:`, `md:` e `lg:` para tablets e desktops. Não mude os breakpoints de configuração, use os originais do Tailwind.

**Acessibilidade:**
Todo formulário, logo ou badge crítico deve possuir propriedades acessíveis corretas (`aria-label`, foco bem delimitado com `focus-visible:ring-brand-blue`).

---
> **Ao finalizar este prompt, o setup da infraestrutura inicial do projeto estará 100% completo e validado, pronto para iniciarmos a codificação das páginas em si. Informe a conclusão com sucesso!**
