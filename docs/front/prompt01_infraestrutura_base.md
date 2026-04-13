# APPLIN — Prompt 01: Infraestrutura Base

> **Instruções para o agente de código:** Este é o **Passo 1** para a criação do frontend do Applin. Siga exatamente estas instruções de inicialização de projeto e instalação de dependências.
> **REGRA DE IDEMPOTÊNCIA:** Antes de criar arquivos ou rodar instalações, verifique se elas já existem. Se já existir: NÃO recrie, NÃO sobrescreva se estiver correto. Complete apenas o faltante. NUNCA apague o projeto ou arquivos inteiros já iniciados.

---

## 1. Sobre o Projeto

- **Nome:** Applin
- **URL de produção:** applin.com.br
- **Tipo:** SaaS B2C — Pay-per-use
- **Descrição:** Plataforma de otimização de currículos com IA (Google Gemini) para superar sistemas ATS. O usuário cola seu currículo, informa a vaga desejada, e a IA reescreve e estrutura o conteúdo em um PDF profissional.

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

Criar arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_API_URL=https://api.applin.com.br
NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY=...
```

---
> **Ao finalizar este prompt, informe que está pronto para o "Prompt 02: Design System e Arquitetura de Pastas".**
