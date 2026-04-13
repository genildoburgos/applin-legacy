# APPLIN — Prompt 03: Configurações Globais (Axios e Types)

> **Instruções para o agente de código:** Este é o **Passo 3** para a criação do frontend do Applin. Implemente a instância de cliente HTTP e todas as interfaces globais TypeScript necessárias para o projeto.
> **REGRA DE IDEMPOTÊNCIA:** Se a configuração do Axios ou interfaces globais já existirem, NÃO apague ou sobrescreva os arquivos inteiros do zero. Complete apenas o que faltar sem quebrar o que já existe de válido.

---

## 7. Configuração do Axios (`lib/api.ts`)

Crie o arquivo `lib/api.ts` com a configuração abaixo. Ele lida com injeção automática de token JWT e redirecionamento caso o token expire.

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
    // AVISO TÉCNICO IMPORTANTE: Em Next.js App Router (Server-side/SSR), 
    // chamar localStorage e window sem check de typeof window === 'undefined' QUEBRA a build.
    // Garanta sempre que a API do Browser só seja acessada no cliente!
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('applin_token')
      // Redireciona via window.location para forçar hard reload
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
```

---

## 8. Types Globais (`types/index.ts`)

Crie o arquivo `types/index.ts` e exporte todas as interfaces que definem as estruturas de dados usadas na aplicação.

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
> **Ao finalizar este prompt, informe que está pronto para o "Prompt 04: Estado Global, Rotas e Checklist Final".**
