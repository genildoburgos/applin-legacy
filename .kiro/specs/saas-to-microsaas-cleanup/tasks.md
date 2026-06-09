# Implementation Plan: SaaS to Micro-SaaS Cleanup

## Overview

Systematic removal of user-facing SaaS code and refactoring to a pure micro-SaaS application with admin-only JWT authentication. Each task follows the safe module removal order defined in the design document, ensuring the codebase compiles at every step.

## Tasks

- [ ] 1. Preserve SaaS code and remove DashboardModule
  - [x] 1.1 Create archive branch and remove DashboardModule
    - Create git branch `archive/saas-full` from current HEAD to preserve the full SaaS codebase
    - Remove the `apps/api/src/core/dashboard/` directory (controller, service, tests)
    - Remove `DashboardModule` import and registration from `apps/api/src/app.module.ts`
    - Verify backend compiles with `npx tsc --noEmit`
    - _Requirements: 1.1, 1.2, 5.1, 5.2_

- [x] 2. Remove CandidateProfilesModule
  - [x] 2.1 Remove CandidateProfilesModule and its dependencies
    - Remove `CandidateProfilesService` injection from `ResumesController` (remove ownership checks that relied on candidate profiles)
    - Remove `CandidateProfilesModule` import from `ResumesModule` if present
    - Remove the `apps/api/src/core/candidate-profiles/` directory (controller, service, entities, DTOs, tests)
    - Remove `CandidateProfilesModule` import and registration from `apps/api/src/app.module.ts`
    - Verify backend compiles with `npx tsc --noEmit`
    - _Requirements: 4.1, 4.2, 4.3_

- [x] 3. Remove UsersModule
  - [x] 3.1 Remove UsersModule and all cross-module references
    - Remove `UsersModule` import/dependency from `AuthModule` (`apps/api/src/core/auth/auth.module.ts`)
    - Remove `UsersService` injection from `AuthService` if present
    - Remove the `apps/api/src/core/users/` directory (controller, service, entities, DTOs, cron jobs, tests)
    - Remove `UsersModule` import and registration from `apps/api/src/app.module.ts`
    - Remove any remaining cross-module references to `UsersModule` or `UsersService` in retained modules
    - Verify backend compiles with `npx tsc --noEmit`
    - _Requirements: 3.1, 3.2, 3.3_

- [x] 4. Refactor AuthModule to admin-only JWT
  - [x] 4.1 Create AdminAuthGuard and AdminAuthController
    - Create `apps/api/src/core/auth/guard/admin-auth.guard.ts` implementing `CanActivate` with JWT verification and `type: 'admin'` claim check
    - Create `apps/api/src/core/auth/dto/admin-login.dto.ts` with `username` and `password` fields validated with class-validator
    - Create `apps/api/src/core/auth/admin-auth.controller.ts` with `POST /admin/auth/login` endpoint using bcryptjs for password hash comparison, rate-limited to 5 attempts/minute
    - _Requirements: 2.5, 2.6, 2.9_

  - [x] 4.2 Refactor AuthModule to remove OAuth and user dependencies
    - Remove `PassportModule` registration from `AuthModule`
    - Remove `google.strategy.ts` and `GoogleAuthGuard` (`apps/api/src/core/auth/google.strategy.ts`, `apps/api/src/core/auth/guard/google-auth.guard.ts`)
    - Remove the existing `AuthController` (`apps/api/src/core/auth/auth.controller.ts`) with all public-facing endpoints
    - Remove `AuthService` (`apps/api/src/core/auth/auth.service.ts`) since admin login logic lives in the new controller
    - Remove `apps/api/src/core/auth/guard/auth.guard.ts` and `apps/api/src/core/auth/guard/jwt-auth.guard.ts`
    - Update `AuthModule` to only import `ConfigModule` and `JwtModule`, register `AdminAuthController`, provide and export `AdminAuthGuard` and `JwtModule`
    - Retain `JwtModule.registerAsync` with `JWT_SECRET` and `JWT_EXPIRES_IN` configuration
    - Verify backend compiles with `npx tsc --noEmit`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.12_

  - [ ]* 4.3 Write property tests for AdminAuthGuard and admin login
    - **Property 1: Admin login rejects invalid credentials**
    - **Property 2: AdminAuthGuard rejects invalid tokens**
    - **Property 3: Expired admin token triggers re-authentication**
    - Use `fast-check` to generate random credentials and tokens
    - **Validates: Requirements 2.5, 2.6, 16.9**

  - [ ]* 4.4 Write unit tests for admin auth
    - Test admin login with correct credentials returns valid JWT with `type: 'admin'` claim
    - Test AdminAuthGuard allows request with valid token and sets `adminUser` on request object
    - Test AdminAuthGuard rejects missing, malformed, and expired tokens
    - _Requirements: 2.5, 2.6_

- [x] 5. Checkpoint - Verify auth refactor
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Remove authenticated endpoints from Resumes and Billing
  - [x] 6.1 Remove authenticated resume endpoints
    - Remove all authenticated endpoints from `ResumesController`: `POST /resumes`, `GET /resumes`, `GET /resumes/:id`, `GET /resumes/:id/analysis`, `POST /resumes/:id/pdf`, `POST /resumes/:id/preview-html`, `GET /resumes/:id/download-url`, `PATCH /resumes/:id`, `DELETE /resumes/:id`, `POST /resumes/generate`, `POST /resumes/generate-from-file`
    - Retain only: `POST /resumes/public/generate`, `POST /resumes/public/:id/preview-html`, `PATCH /resumes/public/:id`
    - Remove DTOs and service methods exclusively used by authenticated endpoints
    - Remove `AuthGuard` and `@Public()` decorator usage from the controller
    - Remove `resume-template-plan-policy.ts` if it only served authenticated credit-based logic
    - Update `ResumesModule` to remove any imports no longer needed (e.g., `CandidateProfilesModule` if not already removed)
    - Verify backend compiles with `npx tsc --noEmit`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 7.11, 7.12, 7.13, 7.14_

  - [x] 6.2 Remove authenticated billing endpoints
    - Remove `POST /billing/checkout` and `GET /billing/history` endpoints from `BillingController`
    - Retain: `POST /billing/public-checkout`, `GET /billing/public-status/:paymentId`, `GET /billing/public-order/:orderId`, `POST /billing/webhook`
    - Remove DTOs exclusively used by authenticated billing: `CreateCheckoutDto`, `GetBillingHistoryQueryDto`, `BillingHistoryResponseDto`
    - Remove `AuthGuard` and `@Public()` decorator usage from the controller
    - Remove service methods exclusively used by authenticated billing endpoints
    - Verify backend compiles with `npx tsc --noEmit`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [x] 7. Update admin controllers to AdminAuthGuard
  - [x] 7.1 Replace auth guards on admin controllers
    - Update `MonitoringController` (`apps/api/src/core/monitoring/monitoring.controller.ts`): replace `AuthGuard`/`RolesGuard`/`@Roles(UserRole.ADMIN)` with `@UseGuards(AdminAuthGuard)`, import `AdminAuthGuard` from auth module
    - Update `AdminNotificationsController` (`apps/api/src/core/admin-notifications/admin-notifications.controller.ts`): replace with `@UseGuards(AdminAuthGuard)`
    - Update `AdminOperationalEventsController` (`apps/api/src/core/admin-notifications/admin-operational-events.controller.ts`): replace with `@UseGuards(AdminAuthGuard)`
    - Remove `UserRole` enum imports from admin controllers
    - Ensure `AuthModule` is imported in `MonitoringModule` and `AdminNotificationsModule` (for `AdminAuthGuard` availability)
    - Verify backend compiles with `npx tsc --noEmit`
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [x] 8. Remove @Public decorator, RolesGuard, and Roles decorator
  - [x] 8.1 Remove auth decorators and guards no longer needed
    - Remove `apps/api/src/core/auth/public.decorator.ts` (`@Public()` decorator)
    - Remove `apps/api/src/core/auth/roles.decorator.ts` (`@Roles()` decorator)
    - Remove `apps/api/src/core/auth/guard/roles.guard.ts` (`RolesGuard`)
    - Remove `apps/api/src/core/auth/guard/auth-payload.interface.ts` if it only defined user-related payload types
    - Remove any remaining `@Public()` or `@Roles()` usage in retained controllers
    - Remove `UserRole` enum definition if it exists in the auth module or users entities
    - Remove the `APP_GUARD` for `AuthGuard` from `AppModule` if it was globally registered (check if ThrottlerGuard is the only remaining APP_GUARD)
    - Verify backend compiles with `npx tsc --noEmit`
    - _Requirements: 2.10, 2.11_

- [x] 9. Checkpoint - Verify backend cleanup
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Remove SaaS frontend routes
  - [x] 10.1 Remove authenticated frontend routes
    - Remove `apps/front/src/app/login/` directory
    - Remove `apps/front/src/app/cadastro/` directory
    - Remove `apps/front/src/app/auth/` directory
    - Remove `apps/front/src/app/esqueci-senha/` directory
    - Remove `apps/front/src/app/resetar-senha/` directory
    - Remove `apps/front/src/app/app/` directory tree (includes `/app/resumes`, `/app/account`, etc.)
    - Verify no broken imports reference these removed directories
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6_

  - [x] 10.2 Remove SaaS frontend hooks and components
    - Remove `apps/front/src/hooks/useAuth.ts`
    - Remove `apps/front/src/hooks/useCandidateProfile.ts`
    - Remove `apps/front/src/hooks/useCreditos.ts`
    - Remove `apps/front/src/hooks/useResumeGeneration.ts`
    - Remove `apps/front/src/hooks/useProfileForm.ts`
    - Remove `apps/front/src/hooks/usePasswordForm.ts`
    - Remove `apps/front/src/hooks/useAutoSave.ts`
    - Remove `apps/front/src/components/app/` directory (user dashboard components)
    - Remove any auth-related providers or context from `apps/front/src/components/providers/` if they manage user auth state
    - Fix any broken imports in retained components that referenced removed hooks
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8_

- [x] 11. Create admin panel frontend
  - [x] 11.1 Create admin login page
    - Create `apps/front/src/app/admin/login/page.tsx` with a login form that submits to `POST /admin/auth/login`
    - On successful login, store JWT token in `localStorage` and redirect to `/admin`
    - Display error messages for invalid credentials and rate limiting
    - Display session-expired message when redirected with `?expired=true` query param
    - _Requirements: 16.2, 16.3, 16.9_

  - [x] 11.2 Create admin dashboard layout and page
    - Create `apps/front/src/app/admin/layout.tsx` with auth check: verify JWT exists in `localStorage` and is not expired, redirect to `/admin/login` if invalid
    - Create `apps/front/src/app/admin/page.tsx` as the main admin dashboard
    - Include sections for: metrics/analytics (from `GET /admin/monitoring`), transactions, operational events/logs, Telegram notification status, and infrastructure/VPC control
    - Add `Authorization: Bearer <token>` header to all admin API requests
    - Handle 401 responses by clearing token and redirecting to `/admin/login?expired=true`
    - _Requirements: 16.1, 16.4, 16.5, 16.6, 16.7, 16.8, 16.9, 9.7_

- [x] 12. Update navigation and layout
  - [x] 12.1 Clean up navigation and layout references
    - Remove login/register buttons and links from the site header/navigation in `apps/front/src/components/layout/`
    - Remove "Meu Painel" or dashboard links from the navigation
    - Remove auth-conditional rendering logic from `apps/front/src/app/layout.tsx` (e.g., showing different nav for logged-in users)
    - Retain navigation links to `/canvas`, `/modelos`, `/precos`, and legal pages
    - Update the `/precos` pricing page to reflect only the micro-SaaS single-purchase model (remove subscription/credit package references)
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

- [x] 13. Infrastructure cleanup
  - [x] 13.1 Remove SaaS DynamoDB tables and environment variables
    - Remove the `users` DynamoDB table definition from `infra/terraform/dynamodb.tf`
    - Remove the `candidate_profiles` DynamoDB table definition from `infra/terraform/dynamodb.tf`
    - Remove the `UserIdCreatedAtIndex` GSI from the `transactions` table if present (no longer queried by application code)
    - Remove `TABLE_USERS` and `TABLE_CANDIDATE_PROFILES` environment variable references from Terraform variables/outputs if present
    - Update `apps/api/.env.example`: remove `ALLOW_PUBLIC_REGISTRATION`, `ADMIN_REGISTRATION_SECRET`, `AUTH_COOKIE_NAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `GOOGLE_AUTH_SUCCESS_REDIRECT_URL`, `EMAIL_CONFIRMATION_TTL_SECONDS`, `TABLE_USERS`, `TABLE_CANDIDATE_PROFILES`
    - Add `ADMIN_USERNAME` and `ADMIN_PASSWORD_HASH` to `apps/api/.env.example`
    - Retain `JWT_SECRET`, `JWT_EXPIRES_IN`, and all micro-SaaS environment variables
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7, 12.8, 12.9, 2.7, 2.8, 2.9_

- [x] 14. Remove unused NPM dependencies
  - [x] 14.1 Clean up backend package.json
    - Remove `@nestjs/passport`, `passport`, `passport-google-oauth20` from `apps/api/package.json`
    - Remove corresponding `@types/passport-google-oauth20` from devDependencies if present
    - Retain `@nestjs/jwt` and `bcryptjs` (used by admin auth)
    - Verify no retained module imports a removed package by running `npx tsc --noEmit`
    - Run `npm install` in `apps/api/` to update lock file
    - _Requirements: 15.1, 15.2, 15.4, 15.6, 15.7_

  - [x] 14.2 Clean up frontend package.json
    - Review `apps/front/package.json` for auth-related packages that are no longer needed
    - Remove any packages exclusively used by removed hooks/components (e.g., auth state management libraries)
    - Run `npm install` in `apps/front/` to update lock file
    - _Requirements: 15.5_

- [x] 15. Checkpoint - Verify full cleanup
  - Ensure all tests pass, ask the user if questions arise.

- [x] 16. Validation and final testing
  - [x]* 16.1 Write integration/smoke tests for the cleanup
    - Verify backend compiles without errors (`npx tsc --noEmit` in `apps/api/`)
    - Verify frontend builds without errors (`npx next build` in `apps/front/`)
    - Verify removed directories do not exist (`apps/api/src/core/users/`, `apps/api/src/core/candidate-profiles/`, `apps/api/src/core/dashboard/`)
    - Verify `POST /admin/auth/login` returns JWT with valid credentials
    - Verify admin endpoints return 401 without token
    - Verify public endpoints (`/resumes/public/generate`, `/billing/public-checkout`, `/health`) respond without auth
    - Verify `package.json` does not contain removed dependencies
    - Verify `.env.example` contains `ADMIN_USERNAME` and `ADMIN_PASSWORD_HASH` and does not contain removed variables
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7_

- [x] 17. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- The safe removal order (Dashboard → CandidateProfiles → Users → Auth refactor → Endpoints → Guards → Decorators) ensures the codebase compiles at every step
- Property tests validate the new admin auth system (the only net-new logic)
- All other acceptance criteria are verified through smoke/compilation checks
