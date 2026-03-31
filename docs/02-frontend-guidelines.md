## 1. Core Stack
- **Framework:** Next.js 14+ (STRICTLY App Router `/src/app`). NEVER use the deprecated Pages Router.
- **Language:** TypeScript. Use strict typing for all components, props, and API responses. NEVER use `any`.
- **Styling:** Tailwind CSS. Do NOT use custom `.css` or `.scss` files unless absolutely necessary for external library overrides.
- **UI Components:** Radix UI primitives and/or shadcn/ui. Ensure all components are fully accessible (ARIA compliant).
- **Icons:** Use `lucide-react`.

## 2. Component Architecture
- **Server vs. Client Components:** Default to React Server Components (RSC). Only use `'use client'` directives at the top of the file when interactivity, React hooks (`useState`, `useEffect`), or browser APIs are strictly required.
- **File Structure:** - Place reusable, stateless UI components in `/src/components/ui`.
  - Place complex, domain-specific components in `/src/components/features`.
  - Keep route pages (`page.tsx`) lean. Delegate logic to feature components.

## 3. State Management & Data Fetching
- **Server State:** Use `@tanstack/react-query` (React Query) for data fetching, caching, and polling (e.g., waiting for the asynchronous resume generation to finish).
- **Global Client State:** Use `zustand` for lightweight global state (e.g., managing the user's current available credits or the UI state of the Paywall modal). Do NOT use Redux or React Context for complex state.
- **Forms:** Use `react-hook-form` coupled with `zod` for validation on the intermediary resume editing screens.

## 4. API Communication
- All API calls must point to the NestJS backend.
- Create strongly typed service functions (using `axios` or native `fetch`) in a `/src/services` or `/src/api` directory.
- Handle loading and error states gracefully, especially during the 20-30 second wait time for AI processing (The "Labor Illusion"). Display engaging loading messages to the user.

## 5. Security & Authentication
- Protected routes must check for valid authentication sessions (e.g., JWT cookies) via Next.js Middleware (`middleware.ts`).
- If an unauthenticated user attempts to generate a resume, capture their uploaded file and job description state, redirect them to the Google OAuth login, and resume the process seamlessly upon return.