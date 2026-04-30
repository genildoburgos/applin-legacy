# Boas Praticas Frontend MVP (Applin)

## Objetivo
Padronizar o frontend para acelerar entregas do MVP com consistencia visual, tecnica e de experiencia no modelo atual de creditos com TTL.

## Stack e Diretriz
- `Next.js (App Router)` + `Tailwind CSS v4` + `shadcn/Radix`.
- Estado global com `Zustand` (`authStore` e `curriculosFlowStore`).
- Servicos HTTP centralizados em `front/src/services/*`.
- BFF/proxy em `front/src/app/api/[...path]/route.ts` para trafego browser -> backend.
- Evitar chamadas diretas ao backend no client quando ja existir servico/BFF.

## Regras de Monetizacao no Front
- Nao usar `accountPlan` em logica de UI/negocio.
- Fonte de verdade: `credits` e `creditsExpiry`.
- Antes de gerar curriculo e antes de exportar PDF, sempre chamar `fetchCredits()`.
- Se `credits <= 0`, transicionar para estado `PAYWALL`.
- Exibir validade no header e marcar urgencia em amarelo quando vencimento estiver a menos de 3 dias.

## Paywall e Pricing
- Nao hardcodar preco/pacote em regra de negocio.
- Carregar pacotes via `appService.getConfig()` (`GET /app/config`).
- Tratar `billingPackages` como dinamico (IDs e precos vindos do backend/env).
- CTA e copy devem refletir validade de 30 dias com extensao a cada nova compra.

## Fluxo Principal (`/app`)
- O estado do fluxo e dirigido por `fsmState` em `curriculosFlowStore`.
- Estados principais usados em producao:
  - `BOOTSTRAPPING`, `GENERATING`, `REVIEW_MODE`, `PAYWALL`, `RESUME_LIST`, `EMPTY_STATE`, `SETTINGS`, `ERROR`, `FINAL_GEN`.
- Persistir rascunho com `persistDraft()` nas transicoes relevantes.
- Ao aplicar edicoes locais, fazer autosave para backend antes de exportar.

## URL vs Acao Transiente
- Query params devem representar apenas view navegavel/compartilhavel (`state=NEW_GENERATION`, `state=RESUME_LIST`, `state=SETTINGS`, etc.).
- Acoes transientes (`generate`, `analyzing`, `loading`, requests em andamento) nao devem ser controladas por URL.
- A fonte de verdade para acao e transicao e a FSM no Zustand + callbacks internos de componente.
- `action=generate` deve existir somente como fallback de compatibilidade externa/legada (ex.: links antigos), com limpeza imediata da URL ao entrar no fluxo.
- Durante `GENERATING`, oferecer acao explicita de cancelamento no front; cancelar deve abortar request em andamento e retornar para `NEW_GENERATION` sem travar a UI.
- Se no futuro voltar o cenario "draft antes do auth" com retomada automatica pos-login, implementar regra explicita no store/FSM (ex.: `shouldResumeAfterAuth` + guards), nunca por URL.

## Persistencia de Rascunho
- `localStorage` (`applin_draft`) guarda estado serializado do fluxo.
- Arquivos pequenos sao persistidos em IndexedDB (`applin_draft_db`), grandes ficam em `metadata_only`.
- Nao quebrar compatibilidade do contrato `PersistedDraft` sem migracao.
- Ao alterar schema de draft, versionar e garantir fallback para dados antigos.

## Contratos e Tipos
- Manter `front/src/types/index.ts` alinhado aos DTOs reais da API.
- Campos obrigatorios no contexto atual:
  - Sessao: `credits`, `creditsExpiry?`
  - Billing history: `packageId` e `packageTitle` podem ser `null`
- Toda mudanca de contrato deve atualizar:
  1. type/interface
  2. service
  3. store/componentes consumidores

## Layout, UI e Acessibilidade
- Reusar componentes `src/components/ui` antes de criar novos.
- Usar tokens semanticos (`bg-background`, `text-foreground`, `text-muted-foreground`, `bg-brand`).
- Garantir foco visivel, contraste e navegacao por teclado.
- Testar responsividade minima em `375`, `768` e `1440`.

## Rotas Ativas do Front
- `/` login principal
- `/cadastro`
- `/esqueci-senha`
- `/resetar-senha`
- `/auth/google/callback`
- `/app` (hub principal de geracao/revisao/paywall/lista)
- `/gerar` (entrada de geracao)
- `/ajuda`, `/privacidade`, `/termos`

## Checklist de PR (Frontend)
- Sem referencia nova a `accountPlan`.
- Fluxo de creditos validado em geracao e exportacao.
- `billingPackages` consumido via API de config, sem preco hardcoded em regra.
- Draft continua persistindo e restaurando sem regressao.
- Build do front passando (`npm run build`).
- Lint dos arquivos alterados executado (escopo do diff).

