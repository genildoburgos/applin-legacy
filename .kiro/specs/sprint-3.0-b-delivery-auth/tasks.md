# Plano de Implementação: Sprint 3.0-B — Entrega Perpétua, UX do App & Autenticação

## Overview

Implementação incremental dos 12 requisitos da Sprint 3.0-B, organizados por domínio de dependência. A ordem prioriza fundamentos (métricas, testes, docs) antes de funcionalidades de usuário (auth, vinculação, LGPD, materiais, reuse). TypeScript em todo o stack (NestJS + Next.js).

## Tasks

- [ ] 1. Desativação de Email Marketing e Categorização de Emails
  - [ ] 1.1 Adicionar sistema de categorização de emails no MailService
    - Criar tipo `EmailCategory = 'TRANSACTIONAL' | 'MARKETING'` em `apps/api/src/infrastructure/mail/mail.service.ts`
    - Adicionar método wrapper `sendCategorizedEmail` que verifica a categoria antes de enviar
    - Se categoria `MARKETING`: log warn com evento `EMAIL_MARKETING_BLOCKED` e return sem lançar exceção
    - Se categoria `TRANSACTIONAL`: prosseguir com envio normal via SES
    - Garantir que todos os métodos existentes (`sendKitDeliveryEmail`, `sendOtpEmail`) usam categoria `TRANSACTIONAL`
    - _Requirements: 1.1, 1.2, 1.5_

  - [ ]* 1.2 Write property test para bloqueio de emails marketing
    - **Property 4: Bloqueio de emails marketing**
    - **Validates: Requirements 1.1, 1.5**

  - [ ]* 1.3 Write unit tests para MailService categorizado
    - Testar que emails TRANSACTIONAL passam
    - Testar que emails MARKETING são bloqueados e logam warn
    - Testar que nenhuma exceção é lançada para MARKETING
    - _Requirements: 1.3, 1.4_

- [ ] 2. Métricas Operacionais — Logs Estruturados
  - [ ] 2.1 Adicionar trackers de Kit no MonitoringService
    - Estender `MonitoringService` em `apps/api/src/core/monitoring/monitoring.service.ts` com:
      - `trackKitGenerationStarted(kitId, userId, planId)`
      - `trackKitGenerationCompleted(kitId, durationMs, status, materialsGenerated[])`
      - `trackKitDeliveryFailed(kitId, orderId, retryCount, error)`
      - `trackMaterialDownloaded(kitId, materialType, userId)`
    - Manter contadores in-memory para o snapshot de 24h
    - _Requirements: 2.1, 2.2, 2.4, 2.5_

  - [ ] 2.2 Instrumentar KitEngineService e DeliveryService com logs estruturados
    - Em `KitEngineService.generateKit()`: log `KIT_GENERATION_STARTED` ao iniciar, `KIT_GENERATION_COMPLETED`/`KIT_GENERATION_FAILED` ao concluir
    - Em `DeliveryService.dispatchKitDelivery()`: log `KIT_DELIVERY_DISPATCHED`, `KIT_DELIVERY_COMPLETED`, `KIT_DELIVERY_FAILED`
    - Em `DeliveryFailureRepository.createFailure()`: log nível `error` com `DLQ_ENTRY_CREATED`
    - Todos os logs em JSON com campos exigidos pelos critérios de aceitação
    - _Requirements: 2.1, 2.2, 2.5_

  - [ ] 2.3 Instrumentar BillingService com log de pagamento
    - No handler de webhook aprovado: log `PAYMENT_CONFIRMED` com orderId, userId, planId, amount, provider='MERCADO_PAGO', timestamp
    - _Requirements: 2.3_

  - [ ] 2.4 Estender endpoint GET /monitoring/metrics com contadores de Kit
    - Incluir no snapshot: `kits: { generationsStarted, generationsCompleted, generationsFailed, deliveriesCompleted, deliveriesFailed, dlqEntries, downloadsServed }`
    - _Requirements: 2.6_

  - [ ]* 2.5 Write unit tests para novos trackers do MonitoringService
    - Testar que cada tracker incrementa contadores corretamente
    - Testar que logs estruturados contêm campos obrigatórios
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [ ] 3. Documentação Swagger da API
  - [ ] 3.1 Habilitar Swagger em produção e adicionar decorators
    - Em `apps/api/src/main.ts`: remover condição `if (!isProduction)` para Swagger (manter proteção se necessário via env var `SWAGGER_ENABLED`)
    - Adicionar `@ApiTags`, `@ApiOperation`, `@ApiResponse` em todos os controllers: `AppAuthController`, `KitsController`, `BillingController`
    - Adicionar `@ApiProperty` com exemplos em todos os DTOs de request/response desta sprint
    - Documentar enum `KitStatus` e `MaterialStatus` com `@ApiProperty({ enum: [...] })`
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [ ] 4. Checkpoint — Validar fundamentos
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Consolidar Autenticação OTP com Cookie httpOnly
  - [ ] 5.1 Instalar cookie-parser e configurar no NestJS
    - `npm install cookie-parser @types/cookie-parser` em `apps/api`
    - Adicionar `app.use(cookieParser())` em `main.ts` após `app.use(helmet())`
    - _Requirements: 8.7_

  - [ ] 5.2 Atualizar AppAuthController.verify para setar cookie
    - Injetar `@Res({ passthrough: true })` no método `verify`
    - Após verificação bem-sucedida, setar cookie `applin_session` com opções: `httpOnly: true, secure: true, sameSite: 'strict', maxAge: 30*24*60*60*1000, path: '/'`
    - Não retornar mais o `accessToken` no body (apenas account e expiresInSeconds)
    - _Requirements: 8.2, 8.7_

  - [ ] 5.3 Atualizar AppAuthGuard para ler cookie ou header
    - Em `apps/api/src/core/app-auth/guard/app-auth.guard.ts`: extrair token de `request.cookies?.applin_session` primeiro, fallback para `Authorization: Bearer` header
    - Manter backward-compatibility com clientes que ainda enviam header
    - _Requirements: 8.7_

  - [ ] 5.4 Atualizar AppAuthController.logout para limpar cookie
    - Além de revogar sessão, setar cookie `applin_session` com `maxAge: 0` para apagá-lo no browser
    - _Requirements: 8.5_

  - [ ] 5.5 Estender AppAccountEntity com campo passwordHash opcional
    - Adicionar `passwordHash?: string` na interface `AppAccountEntity`
    - Não implementar fluxo de password nesta sprint — apenas preparar o schema
    - _Requirements: 8.6_

  - [ ]* 5.6 Write property test para bloqueio de challenge após 5 tentativas
    - **Property 6: Validação OTP — tentativas excedidas bloqueiam challenge**
    - **Validates: Requirements 8.3**

  - [ ]* 5.7 Write unit tests para AppAuthService
    - Cenários: challenge criado com sucesso, verificação com código correto, código expirado retorna erro, código inválido incrementa attempts, 5 tentativas bloqueia, logout revoga sessão
    - Cobertura mínima 80%
    - _Requirements: 4.2, 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 6. Vinculação Guest → Conta Autenticada
  - [ ] 6.1 Criar AccountLinkingService
    - Novo arquivo `apps/api/src/core/app-auth/account-linking.service.ts`
    - Método `linkShadowProfile(account: AppAccountEntity): Promise<{ migratedKits: number; migratedTransactions: number }>`
    - Busca shadow profile ID: `anon_${email.replace(/[^a-z0-9]/g, '_')}`
    - Busca kits do shadow via `KitRepository.findByUserId(shadowId)`
    - Compara com kits existentes da conta para evitar duplicatas
    - Atualiza `userId` dos kits e transações para `account.id`
    - Desativa shadow profile (status DELETED)
    - _Requirements: 9.1, 9.2, 9.3, 9.4_

  - [ ] 6.2 Adicionar método findByUserId no KitRepository
    - Usar GSI `UserIndex` (by userId) para query de kits por usuário
    - Retorna `KitRecord[]`
    - _Requirements: 9.2_

  - [ ] 6.3 Adicionar método updateKitUserId no KitRepository
    - Update com condição `attribute_exists(kitId)` para idempotência
    - _Requirements: 9.5_

  - [ ] 6.4 Invocar AccountLinkingService no fluxo de verifyChallenge
    - Após `ensureAccount` e criação de sessão, chamar `linkShadowProfile(account)`
    - Tratar erros com try/catch — falha na vinculação não deve bloquear o login
    - Registrar log estruturado com resultado da vinculação
    - _Requirements: 9.1, 9.2_

  - [ ]* 6.5 Write property test para idempotência da vinculação
    - **Property 1: Idempotência da vinculação guest→conta**
    - **Validates: Requirements 9.5**

  - [ ]* 6.6 Write property test para normalização de email/shadow profile
    - **Property 5: Normalização de email para shadow profile**
    - **Validates: Requirements 6.2, 9.1**

  - [ ]* 6.7 Write unit tests para AccountLinkingService
    - Cenários: shadow com kits migra corretamente, shadow sem kits não faz nada, conta com kits existentes não duplica, múltiplas execuções são idempotentes
    - _Requirements: 9.2, 9.3, 9.4, 9.5_

- [ ] 7. Exclusão de Conta — LGPD
  - [ ] 7.1 Criar AccountDeletionService
    - Novo arquivo `apps/api/src/core/app-auth/account-deletion.service.ts`
    - Método `deleteAccount(account: AppAccountEntity): Promise<void>`
    - Passos: revogar sessões → listar kits → deletar S3 objects → anonimizar kits → anonimizar transações → marcar conta DELETED → enviar email confirmação
    - _Requirements: 10.2, 10.3, 10.4, 10.5, 10.6_

  - [ ] 7.2 Adicionar métodos de anonimização no KitRepository
    - `anonymizeKit(kitId)`: remove dados pessoais do registro, seta `anonymizedAt`
    - _Requirements: 10.3_

  - [ ] 7.3 Adicionar método de anonimização de transações
    - Update: `userId → 'DELETED_USER'`, `email → null`, manter `paymentId, planId, amount, status, createdAt`
    - _Requirements: 10.5_

  - [ ] 7.4 Adicionar endpoint DELETE /app/auth/account
    - Protegido por `AppAuthGuard`
    - Retorna `{ scheduled: true, deadline: ISO string 72h no futuro }`
    - _Requirements: 10.2_

  - [ ] 7.5 Tratar tentativa de acesso a conta deletada
    - No `AppAuthService.authenticate()`: se account.status === 'DELETED', lançar `UnauthorizedException('Account has been deleted')`
    - _Requirements: 10.7_

  - [ ]* 7.6 Write property test para anonimização de transações
    - **Property 3: Anonimização preserva integridade fiscal**
    - **Validates: Requirements 10.5**

  - [ ]* 7.7 Write unit tests para AccountDeletionService
    - Cenários: conta com kits deletados corretamente, S3 objects removidos, transações anonimizadas, email enviado, conta marcada DELETED
    - _Requirements: 10.2, 10.3, 10.4, 10.5, 10.6, 10.7_

- [ ] 8. Checkpoint — Validar auth e conta
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Canvas como Entrada Principal e Fluxo Guest
  - [ ] 9.1 Criar middleware de redirect / → /canvas
    - Novo arquivo `apps/front/src/middleware.ts`
    - Redirect 307 de `/` para `/canvas`
    - Matcher: `['/']`
    - _Requirements: 5.1_

  - [ ] 9.2 Implementar endpoint de recuperação guest
    - Novo endpoint `GET /app/guest/recover?email=` no `AppAuthController`
    - Busca shadow profile e retorna kits associados
    - Sem autenticação necessária (público, rate-limited)
    - _Requirements: 6.4_

  - [ ] 9.3 Atualizar Canvas para pré-preencher dados de usuário autenticado
    - No hook `useCanvasWizard` ou componente raiz do Canvas: verificar cookie de sessão
    - Se autenticado: chamar `GET /app/auth/me` e pré-preencher email e dados do perfil
    - _Requirements: 5.3_

  - [ ] 9.4 Atualizar header do App para exibir login/perfil
    - Componente header minimalista: logo + botão "Entrar" (guest) ou avatar/nome (autenticado)
    - Mobile-first: apenas esses dois elementos
    - _Requirements: 5.4_

- [ ] 10. Painel de Materiais do Kit — Interface de Cards
  - [ ] 10.1 Criar componente KitMaterialCard
    - Novo arquivo `apps/front/src/components/kit/KitMaterialCard.tsx`
    - Props: `materialType, status, downloadUrl?, onRetry?, onUpgrade?`
    - Estados visuais: COMPLETED (download/preview), PROCESSING (spinner + polling), FAILED (erro + retry), LOCKED (upgrade)
    - Ícones via `lucide-react` conforme mapeamento de tipos
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

  - [ ] 10.2 Criar componente KitMaterialsPanel
    - Grid responsivo: `grid-template-columns: repeat(auto-fill, minmax(280px, 1fr))`
    - Mapeia array de materiais do Kit para KitMaterialCards
    - Determina status de cada card baseado em entitlements do plano
    - _Requirements: 7.1, 7.6_

  - [ ] 10.3 Implementar polling automático para materiais em PROCESSING
    - Hook `useKitPolling(kitId)` com `setInterval(3000)` chamando `GET /kits/:kitId`
    - Para polling quando todos materiais estão COMPLETED ou FAILED
    - _Requirements: 7.3_

  - [ ] 10.4 Implementar endpoint de download de material
    - `GET /kits/:kitId/materials/:materialType/download` no `KitsController`
    - Valida entitlement do plano antes de gerar presigned URL
    - Registra log `MATERIAL_DOWNLOADED` via MonitoringService
    - Retorna redirect para presigned URL S3 (TTL 15min)
    - _Requirements: 7.2, 2.4_

  - [ ]* 10.5 Write property test para entitlements determinam acesso
    - **Property 7: Entitlements determinam acesso a materiais**
    - **Validates: Requirements 7.5**

- [ ] 11. App Mobile-First — Checkout e Polling de Pagamento
  - [ ] 11.1 Criar hook useOrderPolling
    - Novo arquivo `apps/front/src/hooks/useOrderPolling.ts`
    - Polling a cada 5s em `GET /billing/public-order/:orderId/progress`
    - Para quando status é `APPROVED_CREDITED` ou `FAILED`
    - Retorna objeto com status, materials, timestamps
    - _Requirements: 11.3, 11.4_

  - [ ] 11.2 Implementar abertura de checkout em nova aba
    - No componente de planos/checkout: `window.open(checkoutUrl, '_blank')`
    - Manter aba original com tela de "Aguardando pagamento..." + polling
    - _Requirements: 11.2_

  - [ ] 11.3 Implementar animação de desbloqueio progressivo
    - Framer Motion `AnimatePresence` nos KitMaterialCards
    - Transição de LOCKED/PROCESSING → COMPLETED com scale + fade
    - _Requirements: 11.4_

  - [ ] 11.4 Implementar tratamento de falha e retomada
    - Se status `FAILED`: exibir mensagem com botão "Tentar novamente" (redireciona para novo checkout)
    - Se pedido pendente detectado ao entrar no app: exibir opção de retomar
    - _Requirements: 11.5, 11.6_

- [ ] 12. Reutilização de Candidatura
  - [ ] 12.1 Criar endpoint POST /kits/reuse
    - Protegido por `AppAuthGuard`
    - DTO: `{ sourceKitId: string; jobDescription: string; planId: PlanId }`
    - Valida: kit pertence ao usuário, kit está COMPLETED
    - Cria novo kit com mesmo `resumeId`, novo `jobDescription`, referência `sourceKitId`
    - Retorna `{ kitId: string }`
    - _Requirements: 12.2, 12.4_

  - [ ] 12.2 Estender KitRecord com campos de reutilização
    - Adicionar `sourceKitId?: string` e `jobDescription?: string` na interface `KitRecord`
    - Atualizar `KitRepository.createKit()` para aceitar novos campos
    - _Requirements: 12.2, 12.4_

  - [ ] 12.3 Criar endpoint GET /kits/history para histórico
    - Protegido por `AppAuthGuard`
    - Retorna lista de kits do usuário com: kitId, planId, status, jobDescription, createdAt
    - Ordenado por createdAt desc
    - _Requirements: 12.5_

  - [ ] 12.4 Implementar UI de "Nova Candidatura" no frontend
    - Botão "Nova Candidatura" visível quando existe kit COMPLETED
    - Abre modal/form com campo de descrição da vaga + seleção de plano
    - Submete para `POST /kits/reuse`
    - _Requirements: 12.1, 12.3_

  - [ ] 12.5 Implementar UI de histórico de Kits
    - Página/seção com lista de kits anteriores
    - Cada item mostra: data, vaga-alvo (jobDescription), status, botão download (se COMPLETED)
    - _Requirements: 12.5, 12.6_

- [ ] 13. Testes E2E e Cobertura Final
  - [ ]* 13.1 Write E2E test para fluxo checkout → webhook → kit gerado
    - Arquivo `apps/api/test/checkout-delivery.e2e-spec.ts`
    - Mocks: S3, SES, Mercado Pago API, Gemini AI
    - Fluxo: criar checkout → simular webhook approved → verificar kit COMPLETED → verificar email enviado
    - _Requirements: 4.4, 4.5_

  - [ ]* 13.2 Write E2E test para fluxo OTP completo
    - Arquivo `apps/api/test/auth-otp.e2e-spec.ts`
    - Mocks: SES, DynamoDB
    - Fluxo: request challenge → verify → GET /me → logout → verify /me fails
    - _Requirements: 4.4, 4.5_

  - [ ]* 13.3 Write unit tests para KitEngineService, DeliveryService, KitRecoveryService
    - Cobertura mínima 80% por arquivo
    - Mock de DynamoDB, S3, AI agents
    - _Requirements: 4.1_

  - [ ]* 13.4 Write property test para máquina de estados do Kit
    - **Property 2: Transições válidas da máquina de estados do Kit**
    - **Validates: Requirements 2.1, 2.2**

  - [ ]* 13.5 Write property test para round-trip de KitRecord
    - **Property 8: Round-trip de serialização do KitRecord**
    - **Validates: Requirements 2.1, 2.2**

- [ ] 14. Checkpoint Final — Validar sprint completa
  - Ensure all tests pass, ask the user if questions arise.
  - Executar `npm run test` e `npm run test:e2e` em `apps/api` — ambos devem passar
  - Verificar cobertura mínima de 80% nos services-chave com `npm run test:cov`
  - Verificar Swagger acessível em `/api`

## Notes

- Tasks marcadas com `*` são opcionais e podem ser puladas para MVP mais rápido
- Cada task referencia requisitos específicos para rastreabilidade
- Checkpoints garantem validação incremental
- Property tests validam propriedades universais de correção
- Unit tests validam exemplos específicos e edge cases
- A ordem das tasks respeita dependências: fundamentos → auth → conta → UI → testes finais
