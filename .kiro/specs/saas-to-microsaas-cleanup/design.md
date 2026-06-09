# Design Document: SaaS to Micro-SaaS Cleanup

## Overview

This design covers the systematic transformation of a hybrid SaaS/micro-SaaS application into a pure micro-SaaS product with a protected admin panel. The codebase currently serves two models: an authenticated user platform (registration, login, dashboards, credit-based billing, multi-resume management) and a public micro-SaaS flow (anonymous resume generation, single-purchase checkout, email delivery). The cleanup removes all user-facing SaaS code while preserving the micro-SaaS pipeline and introducing a lean admin JWT authentication system.

**What stays:**
- Public resume generation flow (`POST /resumes/public/generate`, `POST /resumes/public/:id/preview-html`, `PATCH /resumes/public/:id`)
- Public billing flow (`POST /billing/public-checkout`, `GET /billing/public-status/:paymentId`, `GET /billing/public-order/:orderId`, `POST /billing/webhook`)
- Admin monitoring, notifications, and operational events (re-protected with `AdminAuthGuard`)
- Health endpoint, AI module, renderer, mail, Telegram, S3, DynamoDB (resumes, resume_analyses, transactions tables)
- Frontend: `/canvas`, `/`, `/curriculo-com-ia`, `/modelos`, `/precos`, `/pedido`, legal pages
- New: `/admin` route with JWT-protected admin dashboard

**What goes:**
- Users module, candidate profiles module, dashboard module
- All authenticated resume/billing endpoints
- Google OAuth, Passport, user login/registration/password flows
- Frontend: `/login`, `/cadastro`, `/auth`, `/esqueci-senha`, `/resetar-senha`, `/app/*`
- DynamoDB tables: `users`, `candidate_profiles`
- User-facing hooks, components, and auth state management

## Architecture

### High-Level System Architecture (Post-Cleanup)

```mermaid
graph TB
    subgraph "Frontend (Next.js)"
        LP[Landing Pages]
        CV[Canvas Flow]
        AP[Admin Panel]
        PP[Public Pages]
    end

    subgraph "Backend (NestJS)"
        subgraph "Public Endpoints (No Auth)"
            RE[Resumes Public]
            BE[Billing Public]
            HE[Health]
            AC[App Config]
        end
        subgraph "Admin Endpoints (AdminAuthGuard)"
            AL[Admin Auth Login]
            MO[Monitoring]
            AN[Admin Notifications]
            AE[Admin Operational Events]
        end
        subgraph "Infrastructure Modules"
            AI[AI / Gemini]
            RN[Renderer / PDF]
            ML[Mail / SMTP]
            TG[Telegram]
            DB[DynamoDB]
            S3[AWS S3]
        end
    end

    subgraph "External Services"
        MP[Mercado Pago]
        GM[Google Gemini]
        GT[Gotenberg PDF]
        RS[Resend Email]
    end

    CV --> RE
    CV --> BE
    AP --> AL
    AP --> MO
    AP --> AN
    AP --> AE
    BE --> MP
    RE --> AI
    AI --> GM
    RN --> GT
    ML --> RS
    RE --> DB
    BE --> DB
    RE --> S3
```

### Module Dependency Graph (Post-Cleanup)

```mermaid
graph LR
    AppModule --> AuthModule
    AppModule --> ResumesModule
    AppModule --> BillingModule
    AppModule --> MonitoringModule
    AppModule --> AdminNotificationsModule
    AppModule --> HealthModule
    AppModule --> AppConfigModule
    AppModule --> FeedbackModule
    AppModule --> MarketingImagesModule
    AppModule --> OperationalEventsModule

    AuthModule --> JwtModule
    ResumesModule --> AiModule
    ResumesModule --> RendererModule
    ResumesModule --> DynamoDBModule
    ResumesModule --> AwsModule
    BillingModule --> DynamoDBModule
    BillingModule --> MailModule
    BillingModule --> TelegramModule
    AdminNotificationsModule --> TelegramModule
    AdminNotificationsModule --> OperationalEventsModule
    MonitoringModule --> OperationalEventsModule
```

### Safe Module Removal Order

Modules must be removed in dependency order to avoid compilation errors at each step:

```mermaid
graph TD
    A[1. Remove DashboardModule] --> B[2. Remove CandidateProfilesModule]
    B --> C[3. Remove UsersModule]
    C --> D[4. Refactor AuthModule]
    D --> E[5. Remove authenticated endpoints from Resumes/Billing]
    E --> F[6. Update admin controllers to AdminAuthGuard]
    F --> G[7. Remove @Public decorator, RolesGuard, Roles decorator]
```

**Rationale for order:**
1. **DashboardModule** — No other module depends on it. Safe to remove first.
2. **CandidateProfilesModule** — Only `ResumesController` depends on `CandidateProfilesService` (for ownership checks on authenticated endpoints). Since we're removing those endpoints, we remove the dependency first, then the module.
3. **UsersModule** — Depended on by `AuthModule` and `RolesGuard`. Must refactor auth first conceptually, but in practice we remove the module after cutting the dependency from AuthModule.
4. **AuthModule refactor** — Remove OAuth, Passport, UsersModule dependency. Create `AdminAuthGuard` and `POST /admin/auth/login`.
5. **Authenticated endpoints** — Remove from `ResumesController` and `BillingController`.
6. **Admin controllers** — Replace `AuthGuard + RolesGuard` with `AdminAuthGuard`.
7. **Cleanup decorators** — Remove `@Public()`, `RolesGuard`, `@Roles()` since the auth model is now binary: public (no guard) or admin (AdminAuthGuard).

## Components and Interfaces

### New: AdminAuthGuard

```typescript
// apps/api/src/core/auth/guard/admin-auth.guard.ts
@Injectable()
export class AdminAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractBearerToken(request);
    
    if (!token) {
      throw new UnauthorizedException('Missing admin token');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });
      
      if (payload.type !== 'admin') {
        throw new UnauthorizedException('Invalid token type');
      }
      
      request['adminUser'] = { username: payload.sub };
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired admin token');
    }
  }

  private extractBearerToken(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
```

**Design decisions:**
- Bearer-only token extraction (no cookie support needed for admin)
- Token payload includes `type: 'admin'` claim to distinguish from any legacy tokens
- No dependency on UsersModule or database lookups — purely JWT-based
- Constant-time validation via `jwtService.verifyAsync`

### New: Admin Auth Controller

```typescript
// apps/api/src/core/auth/admin-auth.controller.ts
@Controller('admin/auth')
export class AdminAuthController {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async login(@Body() dto: AdminLoginDto): Promise<{ access_token: string }> {
    const adminUsername = this.configService.get<string>('ADMIN_USERNAME');
    const adminPasswordHash = this.configService.get<string>('ADMIN_PASSWORD_HASH');

    if (dto.username !== adminUsername) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    const isValid = await bcrypt.compare(dto.password, adminPasswordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    const token = this.jwtService.sign(
      { sub: adminUsername, type: 'admin' },
      { expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '8h' },
    );

    return { access_token: token };
  }
}
```

**Design decisions:**
- Uses `bcryptjs` for password hash comparison (retains the existing `bcryptjs` dependency)
- `ADMIN_PASSWORD_HASH` is a pre-computed bcrypt hash stored in environment
- Rate-limited to 5 attempts per minute to prevent brute force
- Returns only the JWT token (no user object needed — single admin)
- Longer default expiry (8h) since admin sessions are infrequent

### Refactored: AuthModule (Post-Cleanup)

```typescript
// apps/api/src/core/auth/auth.module.ts
@Module({
  imports: [
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '8h' },
      }),
    }),
  ],
  controllers: [AdminAuthController],
  providers: [AdminAuthGuard],
  exports: [AdminAuthGuard, JwtModule],
})
export class AuthModule {}
```

**Removed:** `PassportModule`, `GoogleStrategy`, `GoogleAuthGuard`, `AuthGuard`, `RolesGuard`, `JwtAuthGuard`, `AuthService`, `AuthController`, `MailModule` import, `UsersModule` dependency.

### Refactored: ResumesController (Post-Cleanup)

Only public endpoints remain:

```typescript
@ApiTags('resumes')
@Controller('resumes')
export class ResumesController {
  constructor(
    private readonly resumesService: ResumesService,
    private readonly pdfRendererService: PdfRendererService,
    private readonly analysisService: AnalysisService,
  ) {}

  @Post('public/generate')    // Retained
  @Post('public/:id/preview-html')  // Retained
  @Patch('public/:id')        // Retained
}
```

**Removed:** `CandidateProfilesService` injection, all authenticated endpoints, `AuthGuard` usage, `@Public()` decorators (no longer needed since controller has no guard).

### Refactored: BillingController (Post-Cleanup)

```typescript
@ApiTags('billing')
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('public-checkout')     // Retained
  @Get('public-status/:paymentId')  // Retained
  @Get('public-order/:orderId')     // Retained
  @Post('webhook')             // Retained
}
```

**Removed:** `AuthGuard` usage, `@Public()` decorators, `POST /billing/checkout`, `GET /billing/history`, associated DTOs.

### Refactored: Admin Controllers

```typescript
// monitoring.controller.ts
@Controller('admin/monitoring')
@UseGuards(AdminAuthGuard)
export class MonitoringController { ... }

// admin-notifications.controller.ts
@Controller('admin/notifications/telegram')
@UseGuards(AdminAuthGuard)
export class AdminNotificationsController { ... }

// admin-operational-events.controller.ts
@Controller('admin/notifications/events')
@UseGuards(AdminAuthGuard)
export class AdminOperationalEventsController { ... }
```

**Removed:** `AuthGuard`, `RolesGuard`, `@Roles(UserRole.ADMIN)`, `UserRole` import.

### New: Admin Panel Frontend (`/admin`)

```
apps/front/src/app/admin/
├── page.tsx          # Main admin dashboard (protected)
├── layout.tsx        # Admin layout with auth check
└── login/
    └── page.tsx      # Admin login form
```

**Auth flow:**
1. User navigates to `/admin`
2. Layout checks for JWT in `localStorage`
3. If no token or expired → redirect to `/admin/login`
4. Login form submits to `POST /admin/auth/login`
5. On success → store token in `localStorage`, redirect to `/admin`
6. Dashboard fetches data with `Authorization: Bearer <token>` header
7. On 401 response → clear token, redirect to `/admin/login` with expired message

### Refactored: AppModule (Post-Cleanup)

```typescript
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    AiModule,
    DynamoDBModule,
    AuthModule,
    AwsModule,
    RendererModule,
    MarketingImagesModule,
    ResumesModule,
    BillingModule,
    AppConfigModule,
    HealthModule,
    MonitoringModule,
    TelegramModule,
    OperationalEventsModule,
    AdminNotificationsModule,
    FeedbackModule,
  ],
  providers: [
    HttpLoggingInterceptor,
    GlobalExceptionFilter,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
```

**Removed:** `UsersModule`, `CandidateProfilesModule`, `DashboardModule`.

## Data Models

### Admin JWT Token Payload

```typescript
interface AdminTokenPayload {
  sub: string;      // admin username
  type: 'admin';   // distinguishes from any legacy user tokens
  iat: number;     // issued at (auto by JWT)
  exp: number;     // expiration (auto by JWT)
}
```

### Admin Login DTO

```typescript
class AdminLoginDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
```

### Environment Variables (Post-Cleanup)

**Added:**
- `ADMIN_USERNAME` — Admin login username
- `ADMIN_PASSWORD_HASH` — Bcrypt hash of admin password

**Removed:**
- `ALLOW_PUBLIC_REGISTRATION`
- `ADMIN_REGISTRATION_SECRET`
- `AUTH_COOKIE_NAME`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_CALLBACK_URL`
- `GOOGLE_AUTH_SUCCESS_REDIRECT_URL`
- `EMAIL_CONFIRMATION_TTL_SECONDS`
- `TABLE_USERS`
- `TABLE_CANDIDATE_PROFILES`

**Retained:**
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `MERCADO_PAGO_ACCESS_TOKEN`, `BILLING_WEBHOOK_SECRET`, `BILLING_*`
- `GEMINI_API_KEYS`, `AI_MODEL_*`
- `AWS_REGION`, `PROVIDER_*`, `TABLE_RESUMES`, `TABLE_RESUME_ANALYSES`, `TABLE_TRANSACTIONS`
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_AUDIT_CHAT_ID`
- `RESEND_API_KEY`, `MAIL_FROM`
- `GOTENBERG_URL`, `GOTENBERG_TIMEOUT_MS`
- `FRONTEND_URL`, `NEXT_PUBLIC_API_URL`

### DynamoDB Tables (Post-Cleanup)

| Table | Status | Rationale |
|-------|--------|-----------|
| `users` | **REMOVED** | No user accounts in micro-SaaS |
| `candidate_profiles` | **REMOVED** | No user-bound profiles |
| `resumes` | Retained | Public resume generation stores here |
| `resume_analyses` | Retained | Public analysis results stored here |
| `transactions` | Retained | Payment tracking for micro-SaaS + admin monitoring |

**Transactions table `UserIdCreatedAtIndex` GSI:** This GSI was used by `GET /billing/history` (authenticated user billing history). Since that endpoint is removed, the GSI is no longer queried by application code. However, it may be useful for admin ad-hoc queries via AWS Console. **Decision:** Remove the GSI from Terraform to keep infrastructure lean. Admin can query by `paymentId` (hash key) or use DynamoDB Scan for monitoring purposes. The admin monitoring endpoint already uses its own query patterns.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Admin login rejects invalid credentials

*For any* pair of credentials (username, password) where either the username does not match `ADMIN_USERNAME` or the password does not match the bcrypt hash in `ADMIN_PASSWORD_HASH`, the `POST /admin/auth/login` endpoint SHALL return a 401 Unauthorized response and SHALL NOT return a JWT token.

**Validates: Requirements 2.5**

### Property 2: AdminAuthGuard rejects invalid tokens

*For any* string that is not a valid JWT signed with `JWT_SECRET` containing `type: 'admin'` in its payload, the `AdminAuthGuard` SHALL throw an `UnauthorizedException` and deny access to the protected route. Conversely, *for any* valid JWT signed with `JWT_SECRET` containing `{ type: 'admin', sub: <username> }` that has not expired, the guard SHALL allow the request to proceed.

**Validates: Requirements 2.6, 8.1**

### Property 3: Expired admin token triggers re-authentication

*For any* admin JWT token whose `exp` claim is in the past, the admin panel frontend SHALL redirect to the login form and display a session-expired message, and the backend `AdminAuthGuard` SHALL reject the request with 401.

**Validates: Requirements 16.9**

## Error Handling

### Admin Authentication Errors

| Scenario | HTTP Status | Response | Frontend Behavior |
|----------|-------------|----------|-------------------|
| Missing Authorization header | 401 | `{ message: "Missing admin token" }` | Redirect to `/admin/login` |
| Malformed/invalid JWT | 401 | `{ message: "Invalid or expired admin token" }` | Redirect to `/admin/login` |
| Expired JWT | 401 | `{ message: "Invalid or expired admin token" }` | Redirect to `/admin/login` with `?expired=true` |
| Wrong credentials on login | 401 | `{ message: "Invalid admin credentials" }` | Show error message on form |
| Rate limit exceeded on login | 429 | `{ message: "Too many requests" }` | Show rate limit message |

### Compilation/Build Errors During Cleanup

Each removal step must result in a compilable codebase. If a removal introduces TypeScript errors:
1. Identify the broken import/reference
2. Determine if the reference is in retained code (fix it) or removed code (remove it)
3. Never leave the codebase in a non-compilable state between steps

### Public Endpoint Error Handling (Unchanged)

The existing error handling for public endpoints (`/resumes/public/*`, `/billing/public-*`, `/billing/webhook`) remains unchanged. The `GlobalExceptionFilter` continues to catch and format all unhandled exceptions.

## Testing Strategy

### Approach

This feature is primarily a **code removal and refactoring** task. The majority of acceptance criteria are SMOKE-level checks (verify files removed, compilation succeeds, endpoints respond). The testable properties focus on the **new admin auth system**, which is the only net-new logic being introduced.

### Property-Based Tests

Property-based testing applies to the new `AdminAuthGuard` and admin login endpoint, which have clear input/output behavior with meaningful input variation.

**Library:** `fast-check` (already available in the Node.js ecosystem, pairs well with Jest)

**Configuration:** Minimum 100 iterations per property test.

**Tests to implement:**

1. **Property 1: Admin login rejects invalid credentials**
   - Generate random username/password pairs (excluding the actual admin credentials)
   - Verify all return 401
   - Tag: `Feature: saas-to-microsaas-cleanup, Property 1: Admin login rejects invalid credentials`

2. **Property 2: AdminAuthGuard rejects invalid tokens**
   - Generate random strings, expired JWTs, JWTs with wrong `type`, JWTs signed with wrong secret
   - Verify all are rejected by the guard
   - Generate valid admin JWTs and verify they pass
   - Tag: `Feature: saas-to-microsaas-cleanup, Property 2: AdminAuthGuard rejects invalid tokens`

3. **Property 3: Expired admin token triggers re-authentication**
   - Generate admin JWTs with `exp` in the past
   - Verify guard rejects them
   - Tag: `Feature: saas-to-microsaas-cleanup, Property 3: Expired admin token triggers re-authentication`

### Unit Tests (Example-Based)

- Admin login with correct credentials returns valid JWT
- Admin login response JWT can be verified and contains expected claims
- AdminAuthGuard allows request with valid token and sets `adminUser` on request
- Public endpoints (`/resumes/public/generate`, `/billing/public-checkout`, etc.) remain accessible without auth
- Admin endpoints return 401 without token

### Integration Tests

- Full admin login → access monitoring → token expiry flow
- Public resume generation end-to-end (unchanged behavior)
- Public checkout creation end-to-end (unchanged behavior)
- Webhook processing end-to-end (unchanged behavior)
- Health endpoint responds after cleanup

### Smoke/Validation Tests

- Backend compiles without errors (`tsc --noEmit`)
- Frontend builds without errors (`next build`)
- Removed directories do not exist
- Removed endpoints return 404
- Retained endpoints respond with expected status codes
- `package.json` does not contain removed dependencies
- `.env.example` contains correct variables (no removed, all added)
- `dynamodb.tf` contains only retained tables

### Test Execution Order

1. Run property tests for admin auth (fast, isolated)
2. Run unit tests for all retained modules
3. Run integration tests for public flow
4. Run smoke validation (compilation, build, endpoint checks)
