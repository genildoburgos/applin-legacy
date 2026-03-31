## 1. Core Stack & Principles
- **Framework:** NestJS (Node.js).
- **Language:** TypeScript. Use strict typing for all methods, parameters, and returns. NEVER use `any`.
- **Database ORM:** Prisma (`@prisma/client`).
- **Architecture:** Follow strict NestJS modular architecture. Separate concerns into `Modules`, `Controllers` (routing and HTTP mapping), and `Services` (business logic). Do NOT put business logic inside Controllers.

## 2. Data Validation & DTOs
- Validate EVERY incoming request payload using `class-validator` and `class-transformer`.
- Create explicit Data Transfer Objects (DTOs) for all POST/PUT/PATCH requests.
- Enable `ValidationPipe` globally in `main.ts` with `whitelist: true` and `forbidNonWhitelisted: true` to strip malicious properties.

## 3. Asynchronous Architecture (n8n Integration)
- **CRITICAL:** The NestJS backend DOES NOT process PDFs, call the Gemini API, or generate PDFs directly.
- **Outbound:** To trigger AI processing, the backend must make a fast HTTP POST request (Webhook) to the external n8n service and immediately return a success response (e.g., `202 Accepted` or `status: PROCESSING`) to the frontend.
- **Inbound:** Create a dedicated `/webhooks` module to receive callbacks from n8n. These endpoints must be protected by validating a custom header (e.g., `x-api-key`).

## 4. Database Access (Prisma)
- Use `PrismaService` (injected via a global PrismaModule) for all database operations.
- Never write raw SQL unless explicitly required for complex performance optimizations.
- Handle Prisma exceptions gracefully using NestJS Exception Filters (e.g., catching unique constraint violations).

## 5. Security & Authentication
- Use Passport.js and JWT for API authentication.
- Protect private routes using a global or controller-level `JwtAuthGuard`.
- Extract user information from the request object using a custom `@CurrentUser()` decorator.

## 6. Error Handling & Logging
- Use standard NestJS `HttpException` classes (e.g., `BadRequestException`, `NotFoundException`).
- Never expose raw database error messages to the client.
- Log critical steps (especially webhook triggers and payment events) using the built-in NestJS `Logger`.