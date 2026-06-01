# Requirements Document

## Introduction

This feature covers the transition from a full SaaS application to a micro-SaaS model. The current codebase mixes both models across frontend (apps/front), backend (apps/api), and infrastructure (infra). The goal is to cleanly remove all user-facing SaaS code (user registration, public login, user dashboards, account management, candidate profiles, multi-resume management, subscription billing) while preserving the micro-SaaS flow (public resume generation canvas, public checkout via Mercado Pago, sales/landing pages, admin monitoring, and email delivery).

A key distinction: the system retains a lean JWT-based admin authentication layer for a protected admin dashboard. All public-facing auth (Google OAuth, user registration, login pages) is removed, but the admin can still authenticate via JWT to access metrics, logs, VPC control, and user/transaction monitoring.

The strategy involves: (1) creating a branch preserving the old SaaS code, (2) removing all user-facing SaaS modules and code paths, (3) refactoring the auth module into an admin-only JWT auth system, and (4) validating that the micro-SaaS flow and admin panel remain fully functional.

## Glossary

- **Cleanup_Process**: The systematic removal of user-facing SaaS code from the codebase while preserving micro-SaaS functionality and admin capabilities
- **Backend**: The NestJS API application located at `apps/api`
- **Frontend**: The Next.js application located at `apps/front`
- **Infrastructure**: The Terraform-managed AWS resources located at `infra/terraform`
- **MicroSaaS_Flow**: The public resume generation, payment, and delivery pipeline that does not require user authentication
- **SaaS_Module**: Any backend module, frontend route, or infrastructure resource that exclusively serves the authenticated end-user model
- **Admin_Module**: Backend modules and frontend components that provide admin-only monitoring, metrics, and configuration capabilities
- **Admin_Auth**: A simplified JWT-based authentication system exclusively for admin routes, using pre-configured admin credentials (not public registration)
- **Admin_Panel**: A protected frontend page providing SaaS metrics, logs, VPC control, and user/transaction monitoring
- **Public_Endpoint**: An API endpoint that does not require JWT authentication
- **Admin_Endpoint**: An API endpoint protected by `AdminAuthGuard` requiring a valid admin JWT token
- **Canvas_Flow**: The public-facing resume generation UI (`CanvasFlow.tsx`) using `/resumes/public/generate`, `/billing/public-checkout`, and `/billing/public-status` endpoints
- **DynamoDB_Table**: An AWS DynamoDB table defined in `infra/terraform/dynamodb.tf`
- **AdminAuthGuard**: A NestJS guard that validates admin JWT tokens on protected admin routes

## Requirements

### Requirement 1: Preserve SaaS Code in a Dedicated Branch

**User Story:** As a developer, I want to preserve the full SaaS codebase in a dedicated git branch, so that I can reference or restore it in the future if needed.

#### Acceptance Criteria

1. WHEN the cleanup process begins, THE Cleanup_Process SHALL create a git branch named `archive/saas-full` from the current main branch HEAD
2. THE Cleanup_Process SHALL verify that the `archive/saas-full` branch contains the complete unmodified SaaS codebase before proceeding with removals

### Requirement 2: Refactor Authentication Module to Admin-Only JWT

**User Story:** As a developer, I want to refactor the authentication module into a lean admin-only JWT system, so that admin routes remain protected while all public-facing auth (OAuth, user login, registration) is removed.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove the Google OAuth strategy (`google.strategy.ts`) and `GoogleAuthGuard` from the auth module
2. THE Cleanup_Process SHALL remove the `PassportModule` registration from the auth module
3. THE Cleanup_Process SHALL remove all public-facing auth controller endpoints: `POST /auth/login`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/confirm-email`, `POST /auth/resend-confirmation`, `GET /auth/google`, `GET /auth/google/callback`, `GET /auth/me`, and `POST /auth/logout`
4. THE Cleanup_Process SHALL retain the `JwtModule` registration with `JWT_SECRET` and `JWT_EXPIRES_IN` configuration for admin token signing and verification
5. THE Cleanup_Process SHALL create a `POST /admin/auth/login` endpoint that authenticates using pre-configured admin credentials and returns a signed JWT token
6. THE Cleanup_Process SHALL create an `AdminAuthGuard` that validates JWT tokens on admin routes using `JwtService` and `JWT_SECRET`
7. THE Cleanup_Process SHALL retain `JWT_SECRET` and `JWT_EXPIRES_IN` environment variables in `.env.example` and deployment configurations
8. THE Cleanup_Process SHALL remove Google OAuth environment variables (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`) from `.env.example` and deployment configurations
9. THE Cleanup_Process SHALL add `ADMIN_USERNAME` and `ADMIN_PASSWORD_HASH` environment variables for pre-configured admin credentials
10. THE Cleanup_Process SHALL remove the `@Public()` decorator definition and usage from retained endpoints since non-admin endpoints become public by default
11. THE Cleanup_Process SHALL remove the `RolesGuard` and `@Roles()` decorator since there is only one role (admin)
12. THE Cleanup_Process SHALL remove the dependency on `UsersModule` from the auth module

### Requirement 3: Remove Users Module from Backend

**User Story:** As a developer, I want to remove the users module, so that user registration, account management, and credit tracking code is eliminated.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove the `apps/api/src/core/users/` directory including controllers, services, entities, DTOs, cron jobs, and tests
2. THE Cleanup_Process SHALL remove the `UsersModule` import and reference from `apps/api/src/app.module.ts`
3. THE Cleanup_Process SHALL remove any cross-module references to `UsersModule` or `UsersService` from retained modules

### Requirement 4: Remove Candidate Profiles Module from Backend

**User Story:** As a developer, I want to remove the candidate profiles module, so that user-bound profile management code is eliminated.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove the `apps/api/src/core/candidate-profiles/` directory including controllers, services, entities, DTOs, and tests
2. THE Cleanup_Process SHALL remove the `CandidateProfilesModule` import and reference from `apps/api/src/app.module.ts`
3. THE Cleanup_Process SHALL remove `CandidateProfilesService` injection from the `ResumesController` and refactor ownership checks that relied on candidate profiles

### Requirement 5: Remove User Dashboard Module from Backend

**User Story:** As a developer, I want to remove the user dashboard module, so that the authenticated user dashboard aggregation logic is eliminated.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove the `apps/api/src/core/dashboard/` directory including controllers, services, and tests
2. THE Cleanup_Process SHALL remove the `DashboardModule` import and reference from `apps/api/src/app.module.ts`

### Requirement 6: Remove Authenticated Billing Endpoints from Backend

**User Story:** As a developer, I want to remove authenticated billing endpoints while keeping public checkout and webhook endpoints, so that only the micro-SaaS payment flow remains.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove the `POST /billing/checkout` endpoint (authenticated user checkout)
2. THE Cleanup_Process SHALL remove the `GET /billing/history` endpoint (authenticated user billing history)
3. THE Cleanup_Process SHALL retain the `POST /billing/public-checkout` endpoint for micro-SaaS payments
4. THE Cleanup_Process SHALL retain the `GET /billing/public-status/:paymentId` endpoint for payment status polling
5. THE Cleanup_Process SHALL retain the `POST /billing/webhook` endpoint for Mercado Pago webhook processing
6. THE Cleanup_Process SHALL remove DTOs and service methods exclusively used by authenticated billing endpoints (`CreateCheckoutDto`, `GetBillingHistoryQueryDto`, `BillingHistoryResponseDto`)

### Requirement 7: Remove Authenticated Resume Endpoints from Backend

**User Story:** As a developer, I want to remove authenticated resume endpoints while keeping public generation and editing endpoints, so that only the micro-SaaS resume flow remains.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove the `POST /resumes` endpoint (authenticated manual resume creation)
2. THE Cleanup_Process SHALL remove the `GET /resumes` endpoint (list user resumes)
3. THE Cleanup_Process SHALL remove the `GET /resumes/:id` endpoint (get single resume by authenticated user)
4. THE Cleanup_Process SHALL remove the `GET /resumes/:id/analysis` endpoint (get analysis for authenticated user)
5. THE Cleanup_Process SHALL remove the `POST /resumes/:id/pdf` endpoint (authenticated PDF generation)
6. THE Cleanup_Process SHALL remove the `POST /resumes/:id/preview-html` endpoint (authenticated HTML preview)
7. THE Cleanup_Process SHALL remove the `GET /resumes/:id/download-url` endpoint (authenticated download URL)
8. THE Cleanup_Process SHALL remove the `PATCH /resumes/:id` endpoint (authenticated resume update)
9. THE Cleanup_Process SHALL remove the `DELETE /resumes/:id` endpoint (authenticated resume deletion)
10. THE Cleanup_Process SHALL remove the `POST /resumes/generate` endpoint (authenticated ATS generation)
11. THE Cleanup_Process SHALL remove the `POST /resumes/generate-from-file` endpoint (authenticated file-based generation)
12. THE Cleanup_Process SHALL retain the `POST /resumes/public/generate` endpoint for micro-SaaS generation
13. THE Cleanup_Process SHALL retain the `POST /resumes/public/:id/preview-html` endpoint for public preview
14. THE Cleanup_Process SHALL retain the `PATCH /resumes/public/:id` endpoint for public token-based editing

### Requirement 8: Refactor Admin Modules to Use Admin JWT Authentication

**User Story:** As a developer, I want admin modules to use the new AdminAuthGuard with proper JWT authentication, so that admin monitoring and notifications are protected by real token-based auth instead of a simple API key header.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL replace the `AuthGuard` and `RolesGuard` on admin controllers with the new `AdminAuthGuard`
2. THE Cleanup_Process SHALL retain the `GET /admin/monitoring` endpoint functionality protected by `AdminAuthGuard`
3. THE Cleanup_Process SHALL retain the `GET /admin/notifications/telegram/status` endpoint functionality protected by `AdminAuthGuard`
4. THE Cleanup_Process SHALL retain the `POST /admin/notifications/telegram/test` endpoint functionality protected by `AdminAuthGuard`
5. THE Cleanup_Process SHALL retain the admin operational events controller functionality protected by `AdminAuthGuard`
6. THE Cleanup_Process SHALL remove the `UserRole` enum dependency from admin controllers since role checking is replaced by admin-only JWT validation

### Requirement 9: Remove SaaS Frontend Routes and Add Admin Route

**User Story:** As a developer, I want to remove all frontend routes that require end-user authentication and add a protected admin route, so that only public-facing pages and the admin panel remain.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove the `/login` route and page (`apps/front/src/app/login/`)
2. THE Cleanup_Process SHALL remove the `/cadastro` route and page (`apps/front/src/app/cadastro/`)
3. THE Cleanup_Process SHALL remove the `/auth/google/callback` route (`apps/front/src/app/auth/`)
4. THE Cleanup_Process SHALL remove the `/esqueci-senha` route and page (`apps/front/src/app/esqueci-senha/`)
5. THE Cleanup_Process SHALL remove the `/resetar-senha` route and page (`apps/front/src/app/resetar-senha/`)
6. THE Cleanup_Process SHALL remove the `/app` route tree including `/app/resumes`, `/app/resumes/[id]`, `/app/resumes/new`, `/app/account`, and `/app/account/billing` (`apps/front/src/app/app/`)
7. THE Cleanup_Process SHALL create a `/admin` route that is protected by admin JWT authentication
8. THE Cleanup_Process SHALL retain the `/canvas` route (micro-SaaS generation flow)
9. THE Cleanup_Process SHALL retain the `/` root route (landing/sales page)
10. THE Cleanup_Process SHALL retain the `/curriculo-com-ia` route (landing page)
11. THE Cleanup_Process SHALL retain the `/modelos` route (templates showcase)
12. THE Cleanup_Process SHALL retain the `/precos` route (pricing page)
13. THE Cleanup_Process SHALL retain the `/termos`, `/privacidade`, `/reembolso`, and `/ajuda` routes (legal/support pages)

### Requirement 10: Remove SaaS Frontend Components and Hooks

**User Story:** As a developer, I want to remove frontend components and hooks that serve the authenticated user experience, so that the frontend bundle is smaller and free of dead code.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove the `apps/front/src/components/app/` directory (user dashboard components)
2. THE Cleanup_Process SHALL remove the `useAuth` hook (`apps/front/src/hooks/useAuth.ts`)
3. THE Cleanup_Process SHALL remove the `useCandidateProfile` hook (`apps/front/src/hooks/useCandidateProfile.ts`)
4. THE Cleanup_Process SHALL remove the `useCreditos` hook (`apps/front/src/hooks/useCreditos.ts`)
5. THE Cleanup_Process SHALL remove the `useResumeGeneration` hook (`apps/front/src/hooks/useResumeGeneration.ts`)
6. THE Cleanup_Process SHALL remove the `useProfileForm` hook (`apps/front/src/hooks/useProfileForm.ts`)
7. THE Cleanup_Process SHALL remove the `usePasswordForm` hook (`apps/front/src/hooks/usePasswordForm.ts`)
8. THE Cleanup_Process SHALL remove the `useAutoSave` hook (`apps/front/src/hooks/useAutoSave.ts`)
9. THE Cleanup_Process SHALL retain the `useBillingCatalog` hook (used by Canvas_Flow)
10. THE Cleanup_Process SHALL retain the `useCheckoutReturn` hook (used by Canvas_Flow payment return)
11. THE Cleanup_Process SHALL retain the `useIntegratedCheckout` hook (used by Canvas_Flow checkout)
12. THE Cleanup_Process SHALL retain the `useMediaQuery` hook (general utility)
13. THE Cleanup_Process SHALL retain the `usePolling` hook (general utility)
14. THE Cleanup_Process SHALL retain the `usePostGenerationAnalysis` hook (used by Canvas_Flow)
15. THE Cleanup_Process SHALL retain the `useResumeExport` hook (used by Canvas_Flow)

### Requirement 11: Remove SaaS-Only DynamoDB Tables from Infrastructure

**User Story:** As a developer, I want to mark SaaS-only DynamoDB tables for removal from the infrastructure definition, so that the infrastructure reflects only micro-SaaS needs.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove the `users` DynamoDB table definition from `infra/terraform/dynamodb.tf`
2. THE Cleanup_Process SHALL remove the `candidate_profiles` DynamoDB table definition from `infra/terraform/dynamodb.tf`
3. THE Cleanup_Process SHALL retain the `resumes` DynamoDB table (used by public resume generation)
4. THE Cleanup_Process SHALL retain the `resume_analyses` DynamoDB table (used by public resume analysis)
5. THE Cleanup_Process SHALL retain the `transactions` DynamoDB table (used by public billing/webhook flow and admin transaction monitoring)
6. IF the `transactions` table has a `userId` GSI that is no longer needed, THEN THE Cleanup_Process SHALL evaluate whether to remove or repurpose the index

### Requirement 12: Remove SaaS-Related Environment Variables and Configuration

**User Story:** As a developer, I want to remove environment variables that only serve the user-facing SaaS model, so that deployment configuration is clean and minimal.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove `ALLOW_PUBLIC_REGISTRATION` environment variable from configuration files
2. THE Cleanup_Process SHALL remove `ADMIN_REGISTRATION_SECRET` environment variable from configuration files
3. THE Cleanup_Process SHALL remove `AUTH_COOKIE_NAME` environment variable from configuration files
4. THE Cleanup_Process SHALL retain `JWT_SECRET` and `JWT_EXPIRES_IN` environment variables (used by Admin_Auth)
5. THE Cleanup_Process SHALL retain Mercado Pago environment variables (`MERCADO_PAGO_ACCESS_TOKEN`, `MERCADO_PAGO_WEBHOOK_SECRET`)
6. THE Cleanup_Process SHALL retain email/SMTP environment variables used for resume delivery
7. THE Cleanup_Process SHALL retain AI/Gemini environment variables used for resume generation
8. THE Cleanup_Process SHALL retain AWS/S3/DynamoDB environment variables used by retained infrastructure
9. THE Cleanup_Process SHALL retain Telegram environment variables used by admin notifications

### Requirement 13: Validate Micro-SaaS Flow Integrity After Cleanup

**User Story:** As a developer, I want to validate that the micro-SaaS flow works end-to-end after cleanup, so that I have confidence the removal did not break the core business flow.

#### Acceptance Criteria

1. WHEN the cleanup is complete, THE Backend SHALL successfully compile without TypeScript errors
2. WHEN the cleanup is complete, THE Frontend SHALL successfully build without compilation errors
3. WHEN the cleanup is complete, THE Backend SHALL respond to `POST /resumes/public/generate` with a valid resume generation response
4. WHEN the cleanup is complete, THE Backend SHALL respond to `POST /billing/public-checkout` with a valid Mercado Pago checkout URL
5. WHEN the cleanup is complete, THE Backend SHALL respond to `GET /billing/public-status/:paymentId` with a valid payment status
6. WHEN the cleanup is complete, THE Backend SHALL respond to `POST /billing/webhook` and process payment notifications
7. WHEN the cleanup is complete, THE Backend SHALL respond to `GET /health` with a healthy status
8. WHEN the cleanup is complete, THE Frontend SHALL render the `/canvas` page with the full generation flow

### Requirement 14: Update Navigation and Layout References

**User Story:** As a developer, I want to remove navigation links and layout references to SaaS features, so that the UI does not contain dead links or references to removed pages.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove login/register buttons and links from the site header/navigation
2. THE Cleanup_Process SHALL remove "Meu Painel" or dashboard links from the navigation
3. THE Cleanup_Process SHALL remove any auth-conditional rendering logic from the layout (`apps/front/src/app/layout.tsx`)
4. THE Cleanup_Process SHALL retain navigation links to `/canvas`, `/modelos`, `/precos`, and legal pages
5. THE Cleanup_Process SHALL update the `/precos` pricing page to reflect only the micro-SaaS single-purchase model (remove subscription/credit package references)

### Requirement 15: Remove Unused NPM Dependencies

**User Story:** As a developer, I want to remove npm packages that are only used by user-facing SaaS features while keeping packages needed for admin JWT auth, so that the dependency tree is lean and the build is faster.

#### Acceptance Criteria

1. THE Cleanup_Process SHALL remove backend OAuth/Passport packages (`@nestjs/passport`, `passport`, `passport-google-oauth20`)
2. THE Cleanup_Process SHALL retain `@nestjs/jwt` and `jsonwebtoken` packages (used by Admin_Auth for token signing and verification)
3. THE Cleanup_Process SHALL remove `bcrypt` package IF admin password verification uses a pre-hashed environment variable compared via constant-time string comparison
4. THE Cleanup_Process SHALL retain `bcryptjs` package IF admin password verification requires bcrypt hash comparison against `ADMIN_PASSWORD_HASH`
5. THE Cleanup_Process SHALL remove frontend auth-related packages if any exist (e.g., auth state management libraries)
6. THE Cleanup_Process SHALL verify that no retained module imports a removed package before deletion
7. WHEN a package is shared between SaaS and micro-SaaS code, THE Cleanup_Process SHALL retain the package

### Requirement 16: Admin Panel Frontend Feature

**User Story:** As a developer, I want a protected admin panel page in the frontend, so that I can monitor SaaS metrics, view logs, control VPC settings, and oversee user transactions from a single dashboard.

#### Acceptance Criteria

1. THE Admin_Panel SHALL require admin JWT authentication before rendering any content
2. WHEN an unauthenticated user navigates to `/admin`, THE Frontend SHALL display a login form that authenticates against `POST /admin/auth/login`
3. WHEN valid admin credentials are submitted, THE Frontend SHALL store the returned JWT token and grant access to the admin dashboard
4. THE Admin_Panel SHALL display a metrics/analytics section showing system health, request rates, and resource usage from the `GET /admin/monitoring` endpoint
5. THE Admin_Panel SHALL display a transactions section showing recent payment transactions with status, amount, and email from the `transactions` DynamoDB table
6. THE Admin_Panel SHALL display a logs section showing recent operational events from the admin operational events endpoint
7. THE Admin_Panel SHALL display a VPC/infrastructure control section for viewing and managing infrastructure status
8. THE Admin_Panel SHALL display a notifications section showing Telegram notification status and providing a test notification trigger
9. IF the admin JWT token expires or becomes invalid, THEN THE Admin_Panel SHALL redirect the admin to the login form with a session-expired message
