# APPLIN — Especificação Completa de Frontend para Agente de Código

> **Instruções para o agente:** Leia este documento integralmente antes de escrever qualquer linha de código. 
> **GOVERNANÇA E AUTORIDADE (IMPORTANTE):** 
> 1. Este documento é a **FONTE ÚNICA DE VERDADE para Regras de Negócio e Comportamento de Produto/Arquitetura**. Em caso de conflitos, a Spec vence.
> 2. No entanto, para fins de **Copy (texto da tela)** e **Estrutura UI da Landing Page**, o documento `applin_sales_page_skeleton.md` **VENCE** este arquivo. Utilize o Skeleton para saber os textos exatos.
> 3. **IDEMPOTÊNCIA:** Sempre avalie o código existente. **NÃO sobrescreva se estiver correto. NÃO recrie estrutura que já exista. NUNCA apague ou refaça do zero se puder apenas complementar as faltas.** As regras de negócio devem ser estritamente seguidas sem perda de funcionalidades já estabelecidas.

---

## ÍNDICE

1. [Visão Geral do Produto](#1-visão-geral-do-produto)
2. [Stack e Arquitetura Frontend](#2-stack-e-arquitetura-frontend)
3. [Design System](#3-design-system)
4. [Regras de Negócio Críticas](#4-regras-de-negócio-críticas)
5. [Página 1 — Landing Page](#5-página-1--landing-page)
6. [Página 2 — Geração do Currículo](#6-página-2--geração-do-currículo)
7. [Página 3 — Login](#7-página-3--login)
8. [Página 4 — Cadastro](#8-página-4--cadastro)
9. [Página 5 — Planos e Pagamento](#9-página-5--planos-e-pagamento)
10. [Componentes Globais Reutilizáveis](#10-componentes-globais-reutilizáveis)
11. [Integração com a API](#11-integração-com-a-api)
12. [Estados Globais e Gerenciamento de Sessão](#12-estados-globais-e-gerenciamento-de-sessão)
13. [Responsividade e Breakpoints](#13-responsividade-e-breakpoints)
14. [Acessibilidade](#14-acessibilidade)

---

## 1. Visão Geral do Produto

**Nome:** Applin  
**URL:** applin.com.br  
**Tipo:** SaaS B2C — Pay-per-use  
**Proposta de valor:** Otimização de currículos com IA (Google Gemini) para superar sistemas ATS (Applicant Tracking Systems). O usuário cola seu currículo atual, informa a vaga desejada, e a IA reescreve e estrutura o conteúdo em um PDF profissional, 100% legível por robôs de recrutamento.

**Frase-padrão do produto (usar em toda comunicação da interface):**
> "Você gera 1 currículo gratuito no modelo Minimalista com marca d'água. Para remover e escolher o modelo final, você usa 1 crédito."

### Fluxo macro do usuário

```
Landing Page → Cadastro → Página de Geração → [Revisão (Draft)] → Download PDF
                                    ↑
                          Login (usuário retornante)
                                    ↑
                          Planos e Pagamento (quando sem créditos)
```

---

## 2. Stack e Arquitetura Frontend

> **O agente deve usar a stack abaixo. Não substituir por alternativas.**

- **Framework:** Next.js 14+ (App Router)
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS
- **Componentes UI:** shadcn/ui (instalar via CLI)
- **Gerenciamento de estado:** Zustand
- **Formulários:** React Hook Form + Zod (validação)
- **HTTP Client:** Axios com interceptors de autenticação
- **PDF Preview:** react-pdf ou iframe nativo para exibir o PDF retornado pela API
- **Animações:** Framer Motion (apenas onde especificado)
- **Ícones:** Lucide React
- **Fontes:** Inter (Google Fonts) — aplicar globalmente

### Estrutura de pastas

```
/app
  /layout.tsx                  # Layout raiz com providers globais
  /page.tsx                    # Landing Page
  /login/page.tsx
  /cadastro/page.tsx
  /gerar/page.tsx              # Página de Geração (rota protegida)
  /planos/page.tsx             # Página de Planos (rota protegida)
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
    LoadingSpinner.tsx
    ErrorBanner.tsx
    SuccessBanner.tsx
/store
  /authStore.ts                # ÚNICA fonte de verdade sobre o Usuário e Sessão. Tudo relativo a autenticação/crédito fica aqui.
  /geracaoStore.ts             # ÚNICA fonte de verdade do fluxo de Geração. Não duplique seus valores em estados locais na página.
/services                      # Camada de chamadas puras da API (usando `lib/api.ts` apenas p/ configuração base)
  /auth.service.ts
  /curriculo.service.ts
  /pagamento.service.ts
/lib
  /api.ts                      # Instância Axios (Aviso TKN-B: não use browser APIs sem try/catch em node environment!)
  /validators.ts               # Schemas Zod
/types
  /index.ts                    # Types e interfaces globais
/hooks
  /useAuth.ts
  /useCreditos.ts
```

---

## 3. Design System

### Paleta de Cores

```css
/* Primárias */
--brand-dark:   #0F2D6B;   /* Azul escuro — headers, backgrounds de destaque */
--brand-blue:   #1A56DB;   /* Azul principal — botões, links, destaques */
--brand-light:  #EBF2FF;   /* Azul claro — backgrounds informativos */

/* Neutras */
--white:        #FFFFFF;
--gray-50:      #F9FAFB;
--gray-100:     #F3F4F6;
--gray-200:     #E5E7EB;
--gray-500:     #6B7280;
--gray-700:     #374151;
--gray-900:     #111827;

/* Semânticas */
--success-bg:   #D1FAE5;
--success-text: #065F46;
--warning-bg:   #FEF3C7;
--warning-text: #92400E;
--error-bg:     #FEE2E2;
--error-text:   #991B1B;
--info-bg:      #EDE9FE;
--info-text:    #5B21B6;
```

### Tipografia

```
Font family: Inter, sans-serif

/* Tamanhos */
--text-xs:   12px
--text-sm:   14px
--text-base: 16px
--text-lg:   18px
--text-xl:   20px
--text-2xl:  24px
--text-3xl:  30px
--text-4xl:  36px
--text-5xl:  48px

/* Hierarquia de headings na landing page */
H1 (Hero título):     48px, bold, --gray-900
H2 (seção título):    30px, bold, --brand-dark
H3 (card título):     20px, semibold, --brand-dark
Body:                 16px, regular, --gray-700
Caption/label:        14px, regular, --gray-500
```

### Espaçamento

Usar escala Tailwind padrão. Seções da landing page com `py-20` (80px) verticalmente. Cards com `p-6`. Inputs com `p-3`.

### Bordas e Sombras

```
Cards normais:     rounded-xl, shadow-sm, border border-gray-200
Card destaque:     rounded-xl, shadow-lg, border-2 border-brand-blue
Botões:            rounded-lg
Inputs:            rounded-lg, border border-gray-300, focus:border-brand-blue
```

### Botões

```
/* Primário */
bg-brand-blue text-white font-semibold px-6 py-3 rounded-lg
hover:bg-blue-700 transition-colors

/* Secundário (outline) */
border-2 border-brand-blue text-brand-blue font-semibold px-6 py-3 rounded-lg
hover:bg-brand-light transition-colors

/* Ghost (apenas texto) */
text-brand-blue font-medium underline-offset-2 hover:underline

/* Destrutivo / alerta */
bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700

/* Disabled (todos os tipos) */
opacity-50 cursor-not-allowed pointer-events-none
```

---

## 4. Regras de Negócio Críticas

> **O agente deve implementar estas regras em toda a interface. São invioláveis.**

### 4.1 Sistema de Créditos

- `1 crédito = 1 geração completa de currículo`
- O crédito é consumido apenas após o PDF ser gerado com sucesso
- Créditos não expiram
- Créditos se acumulam entre compras (comprar Pro + Expert = 13 créditos)
- O usuário vê seu saldo de créditos em todo momento na área logada

### 4.2 Geração Gratuita

- Cada conta tem direito a **exatamente 1 geração gratuita**, não renovável
- A geração gratuita usa o **modelo Minimalista** exclusivamente
- A geração gratuita **usa IA normalmente** — o conteúdo é idêntico ao pago
- O PDF gratuito sai **com marca d'água**
- O estado "geração gratuita usada" deve ser armazenado e consultado via API

### 4.3 Remoção de Marca d'Água

- Para remover a marca d'água, o usuário gasta **1 crédito**
- Ao remover, pode escolher **qualquer um dos 5 modelos**
- Isso é comunicado claramente antes da geração gratuita e após o download

### 4.4 Modelos disponíveis

| Modelo       | ATS Score | Disponível no gratuito |
|--------------|-----------|------------------------|
| Minimalista  | Alto      | ✅ Sim                 |
| Harvard      | Alto      | ❌ Requer crédito      |
| LinkedIn     | Alto      | ❌ Requer crédito      |
| Profissional | Médio     | ❌ Requer crédito      |
| Moderno      | Médio     | ❌ Requer crédito      |

### 4.5 Idiomas

- Português, Inglês e Espanhol disponíveis
- Mesmo custo (1 crédito) independente do idioma
- Na geração gratuita, todos os idiomas estão disponíveis

### 4.6 Entrada e Saída

- **Entrada:** Texto colado pelo usuário (extraído de PDF selecionável) + descrição da vaga
- **Saída:** Arquivo PDF
- A interface não faz upload de arquivo — o usuário copia e cola o texto do currículo

### 4.7 Planos

| Plano     | Créditos | Preço    | Por currículo |
|-----------|----------|----------|---------------|
| Essential | 1        | R$ 14,90 | R$ 14,90      |
| Pro       | 3        | R$ 29,90 | R$ 9,97       |
| Expert    | 10       | R$ 69,90 | R$ 6,99       |

Pagamento via **Mercado Pago**. Após confirmação, créditos são adicionados automaticamente.

---

## 5. Página 1 — Landing Page

**Rota:** `/`  
**Arquivo:** `app/page.tsx`  
**Tipo:** Página pública, sem autenticação necessária  
**Objetivo:** Converter visitantes em usuários cadastrados

> **ATENÇÃO AO AGENTE:** Os conteúdos detalhados, textos exatos (copy), mockups e IDs HTML exatos descritos nas subseções de Landing Page a seguir **DEVEM vir obrigatoriamente do documento `applin_sales_page_skeleton.md`** em caso de divergência ou implementação técnica. Consulte este arquivo atual APENAS como base de referência de negócio. Evite duplicar essas responsabilidades!

---

---

## 6. Página 2 — Geração do Currículo

**Rota:** `/gerar`  
**Arquivo:** `app/gerar/page.tsx`  
**Proteção:** Rota protegida — redirecionar para `/login` se não autenticado  
**Objetivo:** Fluxo principal de geração do currículo

**Header simplificado (sem menu de navegação):**
```
[Logo Applin]          [Olá, {nome}]   [🪙 {N} créditos]   [Sair]
```
O saldo de créditos deve ser atualizado em tempo real após cada geração.

**Fluxo de 3 etapas** com stepper visual no topo:
```
[1. Dados] ——— [2. Revisão] ——— [3. Download]
```
Etapa atual destacada. Etapas anteriores marcadas com ✓. Etapas futuras em cinza.

---

### 6.1 ETAPA 1 — Entrada de Dados (componente `InputStep.tsx`)

**Título:**
```
Vamos otimizar seu currículo
```
**Subtítulo:**
```
Cole seu currículo atual e a vaga que deseja. A IA faz o resto.
```

**Campo 1 — Currículo atual:**
```
Label: "Seu currículo atual"
Textarea — altura mínima: 200px, resize vertical
Placeholder: "Cole aqui o texto do seu currículo atual..."
Dica abaixo: "💡 Abra seu PDF, selecione todo o texto (Ctrl+A) e cole aqui. Funciona com PDFs do Canva, Word e outros."
Validação: obrigatório, mínimo 100 caracteres
```

**Campo 2 — Descrição da vaga:**
```
Label: "Vaga desejada"
Textarea — altura mínima: 120px
Placeholder: "Cole aqui a descrição da vaga ou descreva o cargo e área que está buscando..."
Dica abaixo: "💡 Quanto mais detalhes da vaga você incluir, mais precisa será a otimização."
Validação: obrigatório, mínimo 20 caracteres
```

**Seleção de modelo:**
```
Label: "Escolha o modelo de currículo"
```
Grid de 5 cards clicáveis (componente `ModelCard.tsx`). Cada card:
- Preview visual (imagem do modelo)
- Nome do modelo
- Badge ATS Score
- Estado selecionado: borda azul + fundo brand-light
- Modelos pagos quando sem crédito: overlay semitransparente + ícone `Lock` + texto "Requer 1 crédito"
- Modelo Minimalista: badge verde "Grátis" quando usuário não usou o gratuito ainda

Regra de seleção:
- Se usuário sem créditos e gratuito disponível: só Minimalista selecionável
- Se usuário sem créditos e gratuito já usado: nenhum modelo selecionável, exibir banner de compra
- Se usuário com créditos: todos os 5 modelos selecionáveis

**Seleção de idioma:**
```
Label: "Idioma do currículo"
Radio buttons estilizados (não input nativo):
  🇧🇷 Português   🇺🇸 Inglês   🇪🇸 Espanhol
Default: Português selecionado
```

**Indicador de custo antes do botão:**

Se vai usar gratuito:
```
[Banner azul claro]
✓ Esta geração é gratuita — modelo Minimalista com marca d'água
  Para escolher outros modelos, você precisará de 1 crédito após esta geração.
```

Se vai usar crédito:
```
[Banner cinza]
🪙 Esta geração consumirá 1 crédito. Saldo atual: {N} créditos.
```

Se sem créditos e gratuito já usado:
```
[Banner laranja]
⚠️ Você não tem créditos disponíveis.
[Botão] Comprar créditos →
```

**Botão de geração:**
```
Estado normal:    [Botão primário grande] Gerar meu currículo →
Estado loading:   [Botão desabilitado com spinner] Otimizando seu currículo... ⏳
```

Abaixo do botão em loading:
```
Isso leva cerca de 30 segundos. Não feche esta página.
[Barra de progresso animada]
```

---

### 6.2 ETAPA 2 — Revisão / Draft (componente `DraftStep.tsx`)

**Título:**
```
Revise seu currículo antes de gerar o PDF
```
**Subtítulo:**
```
A IA otimizou seu conteúdo. Edite qualquer campo antes de finalizar — o PDF final é exatamente o que você aprovar aqui.
```

**Aviso de responsabilidade:**
```
[Banner azul claro com ícone Info]
O Applin otimiza com base nas informações que você forneceu. Revise para garantir que tudo representa sua trajetória real.
```

**Seções editáveis** (exibir em formato de formulário estruturado):

Cada seção tem:
- Título da seção em negrito
- Badge `"✨ Otimizado pela IA"` em amarelo claro nos campos reescritos
- Todos os campos são `<textarea>` ou `<input>` editáveis diretamente

Seções:
1. **Resumo Profissional** — textarea
2. **Experiências Profissionais** — lista de blocos, cada um com:
   - Cargo (input)
   - Empresa (input)
   - Período (input)
   - Descrição / Conquistas (textarea)
   - Botão "Remover experiência" (ícone trash)
3. **Formação Acadêmica** — lista com curso, instituição, período
4. **Habilidades / Skills** — tags editáveis (input de tags)
5. **Idiomas** — lista com idioma + nível

**Botões de ação:**
```
[Botão outline] ← Voltar e refazer
[Botão primário] Gerar PDF final →
```

**Comportamento ao clicar "Gerar PDF final":**
- Exibir loading overlay fullscreen com mensagem: `"Gerando seu PDF... ⏳"`
- Não permitir interação durante geração
- Ao finalizar, avançar para Etapa 3

---

### 6.3 ETAPA 3 — Download (componente `DownloadStep.tsx`)

**Layout:** Centralizado, fundo branco limpo

**Mensagem de sucesso:**
```
[Ícone CheckCircle verde, tamanho grande]
Seu currículo está pronto!
```
Animação de entrada: escala de 0 para 1 com Framer Motion.

**Preview do PDF:**
Exibir miniatura do PDF gerado via `<iframe>` ou componente `react-pdf`. Altura: 400px. Borda suave. Clicável para abrir em tela cheia.

**Botão principal:**
```
[Botão primário grande] ⬇ Baixar PDF
```
Ao clicar: download direto do arquivo retornado pela API.

**Ações secundárias:**
```
[Botão outline] Gerar outro currículo
[Botão ghost] Mudar de modelo (consome novo crédito)
[Link] Comprar mais créditos →
```

**Se foi geração gratuita (com marca d'água):**
```
[Banner azul, destaque]
📌 Este PDF contém a marca d'água do Applin.
Para remover e escolher qualquer modelo profissional, use 1 crédito.
[Botão] Remover marca d'água → (redireciona para /planos com contexto)
```

---

## 7. Página 3 — Login

**Rota:** `/login`  
**Arquivo:** `app/login/page.tsx`  
**Proteção:** Redirecionar para `/gerar` se já autenticado

**Layout:** Tela dividida — esquerda com fundo `brand-dark` e pitch do produto, direita com o formulário de login. Em mobile: apenas formulário.

**Coluna esquerda (desktop only):**
```
[Logo branco]
"Currículos que passam pelo ATS."
"Junte-se a profissionais que estão recebendo mais entrevistas."
[Mockup do PDF — imagem]
```

**Coluna direita — Formulário:**

Título: `"Entrar na sua conta"`

Campos:
```
Label: "E-mail"
Input type="email"
Placeholder: "seu@email.com"
Validação: formato de e-mail válido

Label: "Senha"
Input type="password"
Link à direita do label: "Esqueci minha senha" → /recuperar-senha

Botão: [Primário, width full] "Entrar →"
```

Abaixo do botão:
```
Não tem conta? [Link] Criar conta grátis →
```

**Estados de erro:**
```
[Banner vermelho no topo do formulário]
"E-mail ou senha incorretos. Verifique e tente novamente."
```

**Estado de loading:**
Botão com spinner: `"Entrando..."`

---

## 8. Página 4 — Cadastro

**Rota:** `/cadastro`  
**Arquivo:** `app/cadastro/page.tsx`  
**Proteção:** Redirecionar para `/gerar` se já autenticado

**Layout:** Mesmo padrão da página de Login (split screen).

**Coluna esquerda (desktop only):**
```
[Logo branco]
"Seu primeiro currículo com IA é grátis."
"Sem cartão de crédito. Sem compromisso."
[Badge] "✓ Powered by Google Gemini"
[Mockup do PDF]
```

**Coluna direita — Formulário:**

Badge de valor acima do formulário:
```
[Badge verde] ✓ Primeiro currículo com IA incluso — sem cartão de crédito
```

Título: `"Crie sua conta grátis"`

Campos:
```
Label: "Seu nome"
Input type="text"
Placeholder: "Como você prefere ser chamado?"
Validação: obrigatório, mínimo 2 caracteres

Label: "E-mail"
Input type="email"
Validação: formato válido, não duplicado (validação via API)

Label: "Crie uma senha"
Input type="password"
Validação: mínimo 8 caracteres
Indicador de força: [Fraca] [Média] [Forte] — barra colorizada abaixo do input

Checkbox:
[ ] Concordo com os Termos de Uso e Política de Privacidade
    (links para /termos e /privacidade)
Validação: obrigatório estar marcado

Botão: [Primário, width full] "Criar minha conta →"
```

**Pós-cadastro com sucesso:**
```
[Banner verde + ícone CheckCircle]
"Conta criada com sucesso! Redirecionando para o gerador..."
```
Redirecionar para `/gerar` após 2 segundos.

**Estados de erro:**
```
E-mail já cadastrado: "Este e-mail já possui uma conta. [Link] Entrar →"
Erro genérico: "Ocorreu um erro. Tente novamente."
```

Abaixo do formulário:
```
Já tem conta? [Link] Entrar →
```

---

## 9. Página 5 — Planos e Pagamento

**Rota:** `/planos`  
**Arquivo:** `app/planos/page.tsx`  
**Proteção:** Rota protegida — redirecionar para `/login` se não autenticado

**Header simplificado:**
```
[Logo]    [← Voltar para geração]    [🪙 {N} créditos]
```

**Título:**
```
Escolha seu plano de créditos
```

**Subtítulo:**
```
1 crédito = 1 currículo completo. Qualquer modelo. Qualquer idioma. Sem expiração.
```

**Saldo atual do usuário:**
```
[Caixa informativa] Você tem {N} créditos disponíveis. Novos créditos serão somados ao seu saldo.
```

**Grid de 3 cards de planos** (Essential, Pro, Expert):

Estrutura de cada card:
```tsx
interface PlanCard {
  nome: string
  preco: string
  creditos: number
  precoPorCurriculo: string
  economia?: string         // apenas Expert
  isMelhorOpcao: boolean    // apenas Expert
  features: string[]
}
```

Ao clicar "Comprar":
1. Desabilitar botão + exibir spinner
2. Chamar endpoint da API para iniciar pagamento no Mercado Pago
3. Redirecionar para URL de pagamento retornada pela API

**Pós-pagamento (retorno do Mercado Pago):**

Rota de callback: `/planos/sucesso?credits={N}`

Exibir:
```
[Ícone CheckCircle verde grande]
"Pagamento confirmado!"
"Seus {N} créditos já estão disponíveis."
[Botão primário] "Gerar meu currículo →" → /gerar
```

**Segurança:**
```
[Ícone Lock] Pagamento 100% seguro via Mercado Pago
[Logo Mercado Pago]
```

---

## 10. Componentes Globais Reutilizáveis

### `LoadingSpinner.tsx`
Spinner centralizado com mensagem opcional. Props: `message?: string`, `fullscreen?: boolean`

### `ErrorBanner.tsx`
Banner vermelho com ícone `AlertCircle`. Props: `message: string`, `onDismiss?: () => void`

### `SuccessBanner.tsx`
Banner verde com ícone `CheckCircle`. Props: `message: string`

### `CreditoBadge.tsx`
Badge exibindo saldo de créditos. Props: `creditos: number`. Exibir em vermelho se `creditos === 0`.

### `ProtectedRoute.tsx`
HOC que verifica autenticação. Se não autenticado, redireciona para `/login` com parâmetro `?redirect={currentPath}` para retorno após login.

---

## 11. Integração com a API

### Configuração base (arquivo `lib/api.ts`)

```typescript
import axios from 'axios'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL, // URL da API NestJS
  timeout: 60000, // 60s para geração com IA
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
    if (error.response?.status === 401) {
      localStorage.removeItem('applin_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
```

### Endpoints esperados da API

> **Nota para o agente:** Estes são os contratos esperados. Confirmar com o backend antes de implementar. Adaptar se necessário.

```typescript
// Autenticação
POST /auth/register    → { token: string, user: User }
POST /auth/login       → { token: string, user: User }
GET  /auth/me          → User

// Créditos e Geração
GET  /user/credits     → { creditos: number, gratuito_usado: boolean }
POST /curriculo/gerar  → { draft: DraftData }   // Etapa 1→2
POST /curriculo/pdf    → Blob (PDF file)         // Etapa 2→3

// Pagamento
POST /pagamento/iniciar → { checkout_url: string }  // URL do Mercado Pago
POST /pagamento/webhook → (chamado pelo Mercado Pago)

// Types
interface User {
  id: string
  nome: string
  email: string
  creditos: number
  gratuito_usado: boolean
}

interface DraftData {
  resumo: string
  experiencias: Experiencia[]
  formacao: Formacao[]
  habilidades: string[]
  idiomas: IdiomaItem[]
}

interface PostGerarBody {
  curriculo_texto: string
  descricao_vaga: string
  modelo: 'harvard' | 'linkedin' | 'minimalista' | 'profissional' | 'moderno'
  idioma: 'pt' | 'en' | 'es'
}

interface PostPdfBody {
  draft: DraftData
  modelo: string
  idioma: string
}
```

---

## 12. Estados Globais e Gerenciamento de Sessão

### `store/authStore.ts` (Zustand)

```typescript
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

### `store/geracaoStore.ts` (Zustand)

```typescript
interface GeracaoState {
  etapa: 1 | 2 | 3
  curriculoTexto: string
  descricaoVaga: string
  modeloSelecionado: string
  idiomasSelecionado: string
  draftData: DraftData | null
  pdfBlob: Blob | null
  setEtapa: (etapa: number) => void
  setInputs: (dados: Partial<GeracaoState>) => void
  setDraft: (draft: DraftData) => void
  setPdf: (blob: Blob) => void
  reset: () => void
}
```

### Persistência de sessão

- Token JWT armazenado em `localStorage` sob a chave `applin_token`
- Ao iniciar o app, verificar token e chamar `GET /auth/me` para validar sessão
- Se token inválido ou expirado, limpar store e redirecionar para `/login`

---

## 13. Responsividade e Breakpoints

Usar breakpoints padrão do Tailwind:

| Breakpoint | Largura | Comportamento principal |
|------------|---------|-------------------------|
| `sm`       | 640px   | Layout de tablet pequeno |
| `md`       | 768px   | Tablet — 2 colunas em grids |
| `lg`       | 1024px  | Desktop — layout completo |
| `xl`       | 1280px  | Desktop largo |

**Regras gerais:**
- Mobile-first: escrever estilos base para mobile, adicionar classes responsivas para telas maiores
- Grid de modelos: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` (Minimalista ocupa destaque diferente)
- Grid de preços: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`
- Header: hambúrguer em mobile, menu completo em `lg:`
- Landing split screens (login/cadastro): coluna visual escondida em mobile (`hidden lg:flex`)
- Textareas da geração: largura total em todos os tamanhos
- Cards de plano Expert: em mobile, exibido por último com badge de destaque

---

## 14. Acessibilidade

- Todos os botões com `aria-label` descritivo
- Imagens com `alt` text relevante
- Inputs com `id` e `htmlFor` correspondentes no label
- Focus visible em todos os elementos interativos (`focus-visible:ring-2 focus-visible:ring-brand-blue`)
- Contraste mínimo WCAG AA para todos os textos
- Accordion do FAQ com `aria-expanded` e `aria-controls`
- Tooltips com `role="tooltip"` e `aria-describedby`
- Loading states com `aria-busy="true"` e mensagem para screen readers
- Erros de formulário com `aria-live="polite"` para anúncio automático
- Navegação por teclado funcional em todos os fluxos

---

## RESUMO DE VARIÁVEIS DE AMBIENTE

```env
NEXT_PUBLIC_API_URL=https://api.applin.com.br
NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY=...
```

---

## CHECKLIST DE IMPLEMENTAÇÃO PARA O AGENTE

Execute nesta ordem:

- [ ] Configurar projeto Next.js 14 com TypeScript e Tailwind
- [ ] Instalar e configurar shadcn/ui
- [ ] Instalar dependências: zustand, axios, react-hook-form, zod, framer-motion, lucide-react, react-pdf
- [ ] Criar Design System (tokens de cor e tipografia em tailwind.config.ts)
- [ ] Criar `lib/api.ts` com instância Axios configurada
- [ ] Criar stores Zustand (authStore, geracaoStore)
- [ ] Criar componentes globais (LoadingSpinner, ErrorBanner, SuccessBanner, CreditoBadge, ProtectedRoute)
- [ ] Implementar Header e Footer
- [ ] Implementar Landing Page (10 seções em ordem)
- [ ] Implementar Página de Cadastro
- [ ] Implementar Página de Login
- [ ] Implementar Página de Geração — Etapa 1 (InputStep)
- [ ] Implementar Página de Geração — Etapa 2 (DraftStep)
- [ ] Implementar Página de Geração — Etapa 3 (DownloadStep)
- [ ] Implementar Página de Planos
- [ ] Implementar proteção de rotas
- [ ] Testar fluxo completo: cadastro → geração gratuita → compra → geração paga
- [ ] Validar responsividade em mobile, tablet e desktop
- [ ] Validar acessibilidade básica

---

*Applin — applin.com.br — Especificação Frontend v1.0 — Abril 2026*  
*Documento gerado para uso por agente de código. Implementar fielmente.*
