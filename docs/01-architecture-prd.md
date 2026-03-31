## 1. Project Overview
This project is a B2C SaaS platform that generates ATS-friendly resumes. It takes an old PDF resume and a target job description, uses AI to extract and tailor the content, allows the user to manually edit the generated text, and exports a highly optimized PDF.

## 2. Core Business Logic & Monetization (CRITICAL)
Do NOT implement features that bypass this business model:
- **Freemium Model:** Users can generate a resume for free, but the output PDF MUST contain a prominent visual watermark making it unusable for real job applications.
- **Paywall:** To remove the watermark, users must purchase "credits" (e.g., 3 credits for R$ 20 via PIX/Stripe).
- **Credit Deduction:** 1 credit is deducted ONLY when the user requests the final PDF without a watermark. The initial generation and editing steps do not consume credits.
- **Intermediary Editing:** The AI does NOT generate the PDF directly. The AI generates a structured JSON. The user edits this JSON via a frontend form. The PDF is only generated AFTER the user approves the text.

## 3. High-Level Architecture
The system follows a decoupled, webhook-driven architecture to prevent heavy tasks from blocking the main API.

1. **Frontend (Next.js):** Handles UI, user state, and file uploads.
2. **Backend API (NestJS + Prisma + PostgreSQL):** The core truth. Manages users, credits, transactions, and resume states. It DOES NOT process PDFs or communicate directly with the AI.
3. **Automation Engine (n8n):** An isolated service running on a separate VPS. It receives webhooks from the Backend API, extracts PDF text, prompts the Gemini AI, generates the HTML/PDF using Gotenberg, and sends webhooks back to the Backend API.

## 4. AI Guardrails
- **No Hallucinations:** The AI acts strictly as an optimizer and formatter. It must NEVER invent companies, roles, skills, or degrees not present in the original text.
- **Output Format:** The AI must always return a strictly typed JSON object matching the database contracts, never Markdown text.