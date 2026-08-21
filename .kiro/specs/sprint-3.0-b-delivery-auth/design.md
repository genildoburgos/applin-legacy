# Documento de Design — Sprint 3.0-B: Entrega Perpétua, UX do App & Autenticação

## Overview

Esta sprint consolida a entrega do Kit de Candidatura e a experiência do usuário autenticado no app. O design abrange 12 requisitos organizados em 4 domínios: (1) operações e qualidade (métricas, docs, testes, desativação de marketing), (2) autenticação e conta (OTP consolidado, vinculação guest→conta, LGPD), (3) experiência do Kit (materiais escaláveis, checkout mobile, reutilização) e (4) UX do app (canvas como entrada, fluxo guest).

A abordagem segue os padrões existentes do projeto: módulos NestJS com repositórios DynamoDB, guards para autenticação, e frontend Next.js App Router com localStorage para sessão do canvas. Todas as alterações estendem os módulos existentes (`app-auth`, `kits`, `billing`, `monitoring`) em vez de criar novos.

## Arquitetura

```mermaid
graph TD
    subgraph Frontend["Frontend (Next.js 16)"]
        Canvas["Canvas 3.0"]
        KitPanel["Painel de Materiais"]
        AuthUI["Auth OTP UI"]
        OrderPage["Pedido Polling"]
    end

    subgraph API["Backend (NestJS 11)"]
        AppAuth["AppAuthModule"]
        Kits["KitsModule"]
        Billing["BillingModule"]
        Monitoring["MonitoringModule"]
        AccountMgmt["AccountManagement"]
    end

    subgraph Infra["Infraestrutura"]
        DynamoDB["DynamoDB"]
        S3["S3"]
        SES["SES"]
        MercadoPago["Mercado Pago"]
    end

    Canvas --> Billing
    Canvas --> AppAuth
    KitPanel --> Kits
    AuthUI --> AppAuth
    OrderPage --> Billing

    AppAuth --> DynamoDB
    AppAuth --> SES
    Kits --> DynamoDB
    Kits --> S3
    Billing --> DynamoDB
    Billing --> MercadoPago
    AccountMgmt --> DynamoDB
    AccountMgmt --> S3
    Monitoring --> DynamoDB
```

## Fluxo Principal — Compra e Entrega

```mermaid
sequenceDiagram
    participant U as Usuário
    participant App as Frontend
    participant API as API
    participant MP as Mercado Pago
    participant DDB as DynamoDB
    participant S3 as S3
    participant SES as SES

    U->>App: Preenche Canvas (email, currículo, vaga)
    App->>API: POST /billing/public-checkout
    API->>MP: Criar preferência
    MP-->>API: preferenceId + init_point
    API-->>App: { checkoutUrl }
    App->>U: Abre checkout em nova aba

    MP->>API: POST /billing/webhook (approved)
    API->>DDB: Atualiza Transação
    API->>API: dispatchKitDelivery()
    API->>DDB: Cria Kit (PENDING→PROCESSING)
    API->>S3: Upload materiais gerados
    API->>DDB: Kit → COMPLETED
    API->>SES: Email de entrega

    App->>API: GET /billing/public-order/:id/progress (polling 5s)
    API-->>App: { status, materials[] }
    App->>U: Desbloqueio progressivo dos materiais
```

## Fluxo de Autenticação OTP + Vinculação Guest

```mermaid
sequenceDiagram
    participant U as Usuário
    participant App as Frontend
    participant API as API
    participant DDB as DynamoDB
    participant SES as SES

    U->>App: Clica "Entrar" → informa email
    App->>API: POST /app/auth/request { email }
    API->>DDB: Cria challenge (code hash, TTL 10min)
    API->>SES: Envia OTP 6 dígitos
    API-->>App: { challengeId, expiresInSeconds }

    U->>App: Digita código OTP
    App->>API: POST /app/auth/verify { challengeId, code }
    API->>DDB: Valida challenge
    API->>DDB: ensureAccount(email) → AppAccount
    API->>API: checkShadowProfileLinking(email)
    API->>DDB: Migra kits/transações do shadow_profile
    API->>DDB: Cria sessão (30 dias)
    API-->>App: { accessToken, account }
    App->>App: Set-Cookie httpOnly secure
```

---

## Componentes e Interfaces

### Req 1: Desativação de E-mail Marketing

**Decisão técnica**: O módulo `email-campaigns` não existe no código-fonte. A implementação consiste em garantir que nenhum código de marketing seja adicionado e adicionar um guard/flag no `MailService` que rejeita templates de marketing.

```typescript
// apps/api/src/infrastructure/mail/mail.service.ts — extensão
export type EmailCategory = 'TRANSACTIONAL' | 'MARKETING';

const ALLOWED_CATEGORIES: EmailCategory[] = ['TRANSACTIONAL'];

// Novo método wrapper
async sendEmail(params: { category: EmailCategory; templateId: string; to: string; data: Record<string, unknown> }): Promise<void> {
  if (!ALLOWED_CATEGORIES.includes(params.category)) {
    this.logger.warn(JSON.stringify({
      event: 'EMAIL_MARKETING_BLOCKED',
      templateId: params.templateId,
      to: params.to,
      timestamp: Date.now(),
    }));
    return; // abort sem exceção
  }
  // envio normal via SES
}
```

**Emails transacionais mantidos**:
- `kit_delivery` — links de download após geração
- `otp_challenge` — código de verificação
- `payment_confirmation` — confirmação de pagamento
- `account_deleted` — confirmação LGPD

---

### Req 2: Métricas Operacionais

**Decisão técnica**: Estender o `MonitoringService` existente (in-memory) com novos trackers para Kit e delivery. Adicionar logs estruturados em JSON nos pontos-chave.

```typescript
// Novos métodos no MonitoringService existente
interface KitMetricsData {
  generationsStarted: number;
  generationsCompleted: number;
  generationsFailed: number;
  deliveriesCompleted: number;
  deliveriesFailed: number;
  dlqEntries: number;
  downloadsServed: number;
}

// No KitEngineService — emitir log estruturado
this.logger.log(JSON.stringify({
  event: 'KIT_GENERATION_STARTED',
  kitId,
  userId: kit.userId,
  planId: kit.planId,
  timestamp: Date.now(),
  status: 'STARTED',
}));

// No DeliveryService — emitir log ao concluir
this.logger.log(JSON.stringify({
  event: 'KIT_GENERATION_COMPLETED',
  kitId,
  durationMs: Date.now() - startedAt,
  status: completed.status,
  materialsGenerated: Object.keys(completed.materials).filter(k => completed.materials[k].status === 'COMPLETED'),
}));
```

**Endpoint `GET /monitoring/metrics`**: Já existe. Estender o snapshot com contadores de Kit (gerações, entregas, downloads nas últimas 24h).

---

### Req 3: Documentação da API

**Decisão técnica**: Habilitar Swagger em produção (atualmente desabilitado). Adicionar decorators `@ApiOperation`, `@ApiResponse`, `@ApiTags`, `@ApiProperty` em todos os controllers e DTOs desta sprint.

```typescript
// apps/api/src/main.ts — remover condição isProduction para Swagger
const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('api', app, document);

// Cada DTO recebe @ApiProperty com exemplos
export class KitResponseDto {
  @ApiProperty({ example: 'kit_abc123' })
  kitId: string;

  @ApiProperty({ enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'] })
  status: KitStatus;

  @ApiProperty({ type: 'object', additionalProperties: { $ref: '#/components/schemas/MaterialResponseDto' } })
  materials: Record<string, MaterialResponseDto>;
}
```

---

### Req 4: Testes Automatizados

**Decisão técnica**: Adicionar testes unitários (`*.spec.ts`) ao lado dos services. Mocks do DynamoDB client via `jest.fn()`. Testes E2E com `supertest` + módulos NestJS mockados.

**Cobertura mínima por arquivo**:
- `KitEngineService` — 80%
- `DeliveryService` — 80%
- `KitRecoveryService` — 80%
- `BillingService` — 80%
- `AppAuthService` — 80% (cenários: challenge ok, código expirado, código inválido, tentativas excedidas, logout)

**E2E flows** (`apps/api/test/`):
- `checkout-delivery.e2e-spec.ts` — checkout → webhook → kit gerado
- `auth-otp.e2e-spec.ts` — request → verify → me → logout

---

### Req 5: Canvas como Entrada Principal

**Decisão técnica**: Adicionar `middleware.ts` no App Router para redirecionar `/` → `/canvas`.

```typescript
// apps/front/src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/canvas', request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/'] };
```

---

### Req 6: Fluxo Guest Aprimorado

**Decisão técnica**: O fluxo guest já existe (shadow profile `anon_{email_sanitized}`). Melhorias:

1. **Persistência de progresso**: O `canvas-session.service.ts` já salva estado em localStorage. Adicionar fallback para recuperar do backend via email.
2. **Recuperação por email**: Novo endpoint `GET /app/guest/recover?email=x` retorna kits do shadow profile.

```typescript
// apps/api/src/core/app-auth/app-auth.controller.ts — novo endpoint
@Get('guest/recover')
async recoverGuest(@Query('email') email: string) {
  const sanitized = email.trim().toLowerCase();
  const shadowId = `anon_${sanitized.replace(/[^a-z0-9]/g, '_')}`;
  const kits = await this.kitRepository.findByUserId(shadowId);
  return { userId: shadowId, kits };
}
```

---

### Req 7: Materiais do Kit — Interface de Cards

**Decisão técnica**: Novo componente `KitMaterialsPanel` no frontend com cards por tipo de material.

```typescript
// apps/front/src/components/kit/KitMaterialCard.tsx
interface KitMaterialCardProps {
  materialType: MaterialType;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'LOCKED';
  downloadUrl?: string;
  onRetry?: () => void;
  onUpgrade?: () => void;
}

// Polling automático quando status === 'PROCESSING'
// useEffect com interval de 3000ms chamando GET /kits/:kitId
```

**Layout responsivo**: Grid CSS `grid-template-columns: repeat(auto-fill, minmax(280px, 1fr))` — funciona de 320px a 1440px.

**Mapeamento de tipos para labels**:
```typescript
const MATERIAL_LABELS: Record<MaterialType, { title: string; icon: string }> = {
  OPTIMIZED_RESUME: { title: 'Currículo Otimizado', icon: 'FileText' },
  COMPATIBILITY_REPORT: { title: 'Relatório ATS', icon: 'BarChart3' },
  COVER_LETTER: { title: 'Carta de Apresentação', icon: 'Mail' },
  INTERVIEW_QUESTIONS: { title: 'Roteiro de Entrevista', icon: 'MessageSquare' },
  // ... demais tipos
};
```

---

### Req 8: Consolidar Autenticação OTP

**Decisão técnica**: A autenticação OTP já existe e funciona (`AppAuthService`). Consolidação:

1. **Cookie httpOnly**: Mudar de Bearer token no header para cookie seguro.
2. **Guard atualizado**: `AppAuthGuard` extrai token do cookie OU do header (backward-compatible).
3. **Opção de senha futura**: Adicionar campo `passwordHash?: string` no `AppAccountEntity` (nullable, não exigido).

```typescript
// apps/api/src/core/app-auth/guard/app-auth.guard.ts — atualização
async canActivate(context: ExecutionContext): Promise<boolean> {
  const request = context.switchToHttp().getRequest<AppAuthenticatedRequest>();
  
  // Tenta cookie primeiro, fallback para header
  const cookieToken = request.cookies?.['applin_session'];
  const headerToken = request.headers.authorization?.split(' ')[1];
  const token = cookieToken || headerToken;
  
  if (!token) throw new UnauthorizedException('Missing app session');
  request.appAccount = await this.appAuthService.authenticate(token);
  request.appAccessToken = token;
  return true;
}

// Response do verify — setar cookie
@Post('verify')
async verify(@Body() dto: VerifyAppAuthDto, @Res({ passthrough: true }) res: Response) {
  const result = await this.appAuthService.verifyChallenge(dto.challengeId, dto.code);
  res.cookie('applin_session', result.accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 dias
    path: '/',
  });
  return { account: result.account, expiresInSeconds: result.expiresInSeconds };
}
```

**AppAccountEntity estendida**:
```typescript
export interface AppAccountEntity {
  id: string;
  email: string;
  status: 'ACTIVE' | 'DELETED';
  passwordHash?: string; // futuro — não exigido
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
}
```

---

### Req 9: Vinculação Guest → Conta Autenticada

**Decisão técnica**: Novo serviço `AccountLinkingService` executado após `verifyChallenge` com sucesso.

```typescript
// apps/api/src/core/app-auth/account-linking.service.ts
@Injectable()
export class AccountLinkingService {
  constructor(
    @Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient,
    private readonly kitRepository: KitRepository,
  ) {}

  async linkShadowProfile(account: AppAccountEntity): Promise<{ migratedKits: number; migratedTransactions: number }> {
    const shadowId = `anon_${account.email.replace(/[^a-z0-9]/g, '_')}`;
    
    // Busca kits do shadow profile
    const shadowKits = await this.kitRepository.findByUserId(shadowId);
    if (shadowKits.length === 0) return { migratedKits: 0, migratedTransactions: 0 };

    // Busca kits existentes da conta para evitar duplicatas
    const existingKits = await this.kitRepository.findByUserId(account.id);
    const existingKitIds = new Set(existingKits.map(k => k.kitId));

    let migratedKits = 0;
    let migratedTransactions = 0;

    for (const kit of shadowKits) {
      if (existingKitIds.has(kit.kitId)) continue; // idempotência
      await this.kitRepository.updateKitUserId(kit.kitId, account.id);
      migratedKits++;

      if (kit.orderId) {
        await this.updateTransactionUserId(kit.orderId, account.id);
        migratedTransactions++;
      }
    }

    // Desativa shadow profile
    await this.deactivateShadowProfile(shadowId);

    return { migratedKits, migratedTransactions };
  }

  private async updateTransactionUserId(orderId: string, newUserId: string): Promise<void> {
    await this.client.send(new UpdateCommand({
      TableName: process.env.TABLE_TRANSACTIONS ?? 'Transactions',
      Key: { paymentId: orderId },
      UpdateExpression: 'SET userId = :uid, updatedAt = :now',
      ExpressionAttributeValues: { ':uid': newUserId, ':now': Date.now() },
    }));
  }

  private async deactivateShadowProfile(shadowId: string): Promise<void> {
    await this.client.send(new UpdateCommand({
      TableName: process.env.TABLE_APP_ACCOUNTS ?? 'applin-app-accounts',
      Key: { id: shadowId },
      UpdateExpression: 'SET #status = :deleted, deletedAt = :now',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':deleted': 'DELETED', ':now': Date.now() },
    }));
  }
}
```

**Idempotência**: O `updateKitUserId` usa condição `attribute_exists(kitId)` — múltiplas execuções não duplicam.

---

### Req 10: Exclusão de Conta (LGPD)

**Decisão técnica**: Novo endpoint `DELETE /app/auth/account` protegido pelo `AppAuthGuard`. Processo assíncrono com confirmação por UI.

```typescript
// Novo endpoint no AppAuthController
@Delete('account')
@UseGuards(AppAuthGuard)
async deleteAccount(@Req() request: AppAuthenticatedRequest): Promise<{ scheduled: true; deadline: string }> {
  await this.accountDeletionService.scheduleAccountDeletion(request.appAccount);
  return { scheduled: true, deadline: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString() };
}
```

**AccountDeletionService**:
```typescript
@Injectable()
export class AccountDeletionService {
  async scheduleAccountDeletion(account: AppAccountEntity): Promise<void> {
    // 1. Revogar todas as sessões
    await this.revokeAllSessions(account.id);

    // 2. Listar kits do usuário
    const kits = await this.kitRepository.findByUserId(account.id);

    // 3. Remover arquivos do S3
    for (const kit of kits) {
      for (const [, material] of Object.entries(kit.materials)) {
        if (material.s3Key) await this.s3.deleteObject(material.s3Key);
      }
    }

    // 4. Remover dados pessoais dos kits (manter estrutura para referência)
    for (const kit of kits) {
      await this.kitRepository.anonymizeKit(kit.kitId);
    }

    // 5. Anonimizar transações (manter para fins fiscais)
    await this.anonymizeTransactions(account.id);

    // 6. Marcar conta como deletada
    await this.markAccountDeleted(account.id);

    // 7. Enviar email de confirmação
    await this.mailService.sendAccountDeletedEmail(account.email);
  }
}
```

**Nova tabela não necessária** — usa campos `status: 'DELETED'` e `deletedAt` na tabela existente `applin-app-accounts`.

---

### Req 11: App Mobile-First com Checkout e Polling

**Decisão técnica**: 

1. **Checkout em nova aba**: `window.open(checkoutUrl, '_blank')` — frontend mantém polling na aba original.
2. **Polling**: `useEffect` com `setInterval(5000)` chamando `GET /billing/public-order/:orderId/progress`.
3. **Desbloqueio progressivo**: Animação Framer Motion nos cards conforme cada material muda de `PROCESSING` → `COMPLETED`.

```typescript
// apps/front/src/hooks/useOrderPolling.ts
export function useOrderPolling(orderId: string | null) {
  const [orderStatus, setOrderStatus] = useState<OrderProgress | null>(null);

  useEffect(() => {
    if (!orderId) return;
    const interval = setInterval(async () => {
      const response = await api.get(`/billing/public-order/${orderId}/progress`);
      setOrderStatus(response.data);
      if (response.data.status === 'APPROVED_CREDITED' || response.data.status === 'FAILED') {
        clearInterval(interval);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [orderId]);

  return orderStatus;
}
```

**Performance 3G**: Lazy loading de componentes pesados, preload de fontes, imagens em WebP/AVIF com `next/image`.

---

### Req 12: Reutilização de Candidatura

**Decisão técnica**: Novo endpoint e fluxo no frontend para criar kit a partir de perfil existente.

```typescript
// API — novo endpoint
@Post('kits/reuse')
@UseGuards(AppAuthGuard)
async reuseKit(
  @Req() req: AppAuthenticatedRequest,
  @Body() dto: ReuseKitDto, // { sourceKitId: string; jobDescription: string; planId: PlanId }
): Promise<{ kitId: string; orderId?: string }> {
  // Valida que o kit de origem pertence ao usuário e está COMPLETED
  const sourceKit = await this.kitRepository.requireKit(dto.sourceKitId);
  if (sourceKit.userId !== req.appAccount.id) throw new ForbiddenException();
  if (sourceKit.status !== 'COMPLETED') throw new BadRequestException('Source kit must be completed');
  
  // Cria novo kit com mesmo resumeId mas nova jobDescription
  const newKit = await this.kitRepository.createKit({
    resumeId: sourceKit.resumeId,
    userId: req.appAccount.id,
    planId: dto.planId,
    sourceKitId: dto.sourceKitId,
    jobDescription: dto.jobDescription,
  });
  
  return { kitId: newKit.kitId };
}
```

**Frontend**: Botão "Nova Candidatura" no painel de materiais → abre mini-form com apenas campo de descrição da vaga + seleção de plano.

---

## Modelos de Dados

### KitRecord (extensão)

```typescript
export interface KitRecord {
  kitId: string;
  resumeId: string;
  userId: string;
  planId: PlanId;
  status: KitStatus;
  materials: Record<string, MaterialRecord>;
  createdAt: number;
  updatedAt: number;
  orderId?: string;
  // Novos campos
  sourceKitId?: string;      // Req 12 — kit de origem para reutilização
  jobDescription?: string;   // Req 12 — vaga-alvo
  anonymizedAt?: number;     // Req 10 — quando dados pessoais foram removidos
}
```

### AppAccountEntity (extensão)

```typescript
export interface AppAccountEntity {
  id: string;
  email: string;
  status: 'ACTIVE' | 'DELETED';
  passwordHash?: string;     // Req 8 — futuro, opcional
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;        // Req 10 — timestamp da exclusão
  linkedFromShadow?: string; // Req 9 — ID do shadow profile original
}
```

### TransactionRecord (campos preservados na anonimização)

```typescript
// Após LGPD deletion — campos mantidos:
interface AnonymizedTransactionRecord {
  paymentId: string;       // mantido (chave)
  planId: PlanId;          // mantido (fiscal)
  amount: number;          // mantido (fiscal)
  status: string;          // mantido
  createdAt: number;       // mantido
  // Removidos: email, userId (substituído por 'DELETED_USER'), resumeId
  userId: 'DELETED_USER';
  email: null;
}
```

---

## Tratamento de Erros

### Falha na vinculação guest→conta (Req 9)

**Condição**: DynamoDB throttling durante migração de kits
**Resposta**: Retry com backoff exponencial (3 tentativas)
**Recuperação**: Se falha persiste, marca vinculação como pendente e tenta novamente no próximo login

### Falha na exclusão de conta (Req 10)

**Condição**: S3 deleteObject falha para algum arquivo
**Resposta**: Continua a exclusão dos demais, registra falha no log
**Recuperação**: Cron job semanal varre contas com `status: 'DELETED'` e `deletedAt` há mais de 72h para limpar resíduos

### Checkout interrompido (Req 11)

**Condição**: Usuário fecha aba do Mercado Pago sem concluir
**Resposta**: Pedido permanece em status `PENDING` no DynamoDB
**Recuperação**: Frontend detecta pedido pendente ao retornar ao app e oferece retomada

---

## Estratégia de Testes

### Testes Unitários (Jest)

- **KitEngineService**: mock do S3, DynamoDB, agentes de IA. Testa fluxo de geração, retry de material, transição de estados.
- **DeliveryService**: mock do KitEngine, MailService. Testa dispatch, resend, atualização de transação.
- **AppAuthService**: mock do DynamoDB. Testa challenge, verify, authenticate, revoke.
- **AccountLinkingService**: mock do KitRepository, DynamoDB. Testa migração, idempotência, sem duplicatas.
- **AccountDeletionService**: mock do S3, KitRepository, MailService. Testa anonimização, remoção de arquivos.

### Testes de Propriedade (Property-Based)

**Biblioteca**: `fast-check` (TypeScript)

Propriedades verificáveis:
- Round-trip de serialização de KitRecord
- Idempotência da vinculação guest→conta
- Máquina de estados do Kit (transições válidas)
- Validação de email normalizado para shadow profile

### Testes E2E (Jest + Supertest)

- Fluxo completo: checkout → webhook → kit gerado → download
- Fluxo OTP: request → verify → me → logout
- Fluxo LGPD: autenticar → deletar conta → tentar acessar

---

## Considerações de Performance

- **Polling de 5s (Req 11)**: Endpoint `/billing/public-order/:id/progress` deve retornar em <100ms (leitura simples DynamoDB)
- **Geração paralela de materiais**: `Promise.allSettled` já implementado no `KitEngineService`
- **Frontend 3G**: Code splitting por rota, lazy load do painel de materiais, skeleton loading
- **Métricas in-memory**: Sem impacto em latência (já implementado no `MonitoringService`)

## Considerações de Segurança

- **Cookie httpOnly** (Req 8): Previne XSS de roubar token. `sameSite: strict` previne CSRF.
- **LGPD** (Req 10): Dados pessoais removidos em até 72h. Transações anonimizadas para compliance fiscal.
- **Rate limiting OTP**: 5 tentativas por challenge, 5 requests/hora por IP (throttle existente).
- **Presigned URLs**: Downloads via S3 presigned URLs com TTL de 15 minutos.
- **Vinculação (Req 9)**: Só ocorre após verificação OTP bem-sucedida — previne claim de shadow profiles alheios.

## Dependências

- `cookie-parser` — middleware para parsing de cookies no NestJS (nova dependência)
- `fast-check` — property-based testing (dev dependency)
- `@nestjs/swagger` — já presente, apenas habilitar em produção
- Demais dependências já existem no projeto

---

## Correctness Properties

*Uma propriedade é uma característica ou comportamento que deve ser verdadeiro em todas as execuções válidas do sistema — essencialmente, uma declaração formal sobre o que o sistema deve fazer.*

### Property 1: Idempotência da vinculação guest→conta

*Para qualquer* conta autenticada e shadow profile associado, executar a vinculação múltiplas vezes deve produzir o mesmo resultado — o número de kits na conta não deve aumentar após a primeira execução bem-sucedida.

**Validates: Requirements 9.5**

### Property 2: Transições válidas da máquina de estados do Kit

*Para qualquer* Kit em um estado válido (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`), apenas transições permitidas pela máquina de estados devem ser aceitas. Transições inválidas (ex: `COMPLETED` → `PENDING`) devem ser rejeitadas.

**Validates: Requirements 2.1, 2.2**

### Property 3: Anonimização preserva integridade fiscal

*Para qualquer* transação anonimizada após exclusão de conta, os campos `paymentId`, `planId`, `amount`, `status` e `createdAt` devem permanecer inalterados, enquanto `email` deve ser null e `userId` deve ser `'DELETED_USER'`.

**Validates: Requirements 10.5**

### Property 4: Bloqueio de emails marketing

*Para qualquer* tentativa de envio de email com categoria `MARKETING`, o sistema deve abortar o envio sem lançar exceção e registrar log de nível warn. Emails com categoria `TRANSACTIONAL` devem ser enviados normalmente.

**Validates: Requirements 1.1, 1.5**

### Property 5: Normalização de email para shadow profile

*Para qualquer* string de email válida, a normalização `trim().toLowerCase()` seguida de sanitização para ID de shadow profile deve produzir o mesmo resultado independente de espaços e capitalização no input original.

**Validates: Requirements 6.2, 9.1**

### Property 6: Validação OTP — tentativas excedidas bloqueiam challenge

*Para qualquer* challenge OTP ativo, após 5 tentativas incorretas, todas as tentativas subsequentes devem ser rejeitadas com erro `ForbiddenException`, independente de o código correto ser fornecido.

**Validates: Requirements 8.3**

### Property 7: Entitlements determinam acesso a materiais

*Para qualquer* plano adquirido e material do Kit, o material deve ser acessível para download se e somente se o `MaterialType` estiver na lista de `entitlements` do plano correspondente no catálogo.

**Validates: Requirements 7.5**

### Property 8: Round-trip de serialização do KitRecord

*Para qualquer* `KitRecord` válido, serializar para JSON e deserializar de volta deve produzir um objeto equivalente ao original.

**Validates: Requirements 2.1, 2.2**
