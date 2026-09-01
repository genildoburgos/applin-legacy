# Applin — Product Overview

Applin is a transactional micro-SaaS for ATS-optimized resume generation. Users access `/canvas`, provide an email, upload a resume (PDF/DOCX or plain text), and paste a job description. No account or password required.

**Core flow:**
1. User submits data on `/canvas` → Gemini AI extracts and optimizes the resume
2. User sees a preview and an ATS alignment score (detailed feedback is paywalled)
3. User pays once (Mercado Pago for Brazil, Stripe internationally) → unlocks the full **Candidacy Kit**
4. Payment confirmed via webhook → PDF rendered by Gotenberg, DOCX generated → uploaded to S3 → presigned download links sent via SES

**Candidacy Kit deliverables:** optimized resume (PDF + DOCX), full ATS report, cover letter, WhatsApp/email messages for recruiters, interview prep script, STAR methodology script, and a candidacy checklist.

**Email funnels:** unpaid users enter a 5-email paywall recovery sequence; paid users enter a 5-email post-sale nurturing sequence.

**Canonical public domain:** `https://applin.com.br` — never use `https://app.applin.com.br` in SEO metadata, canonical, OG, JSON-LD, sitemap, or robots.

**Target language:** Portuguese (PT-BR) only. No internationalization.
