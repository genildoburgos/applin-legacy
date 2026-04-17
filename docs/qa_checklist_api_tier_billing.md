# QA Checklist - Tier, Billing and App Config

## Scope
Validate the recent changes for:
- tier restrictions in resume generation/rendering
- billing package + accountPlan upgrade behavior
- `GET /app/config` support visibility by plan

## Preconditions
- API running with valid env vars (`JWT_SECRET`, `BILLING_PACKAGES_JSON`, `SUPPORT_WHATSAPP_URL`)
- At least 3 users available:
- `FREE` user with credits
- `CLASSIC` user with credits
- `ELITE` user with credits
- Valid Bearer tokens for each user

## 1. App Config (`GET /app/config`)
- [ ] Without token, response is `200` and `supportUrl` is `null`.
- [ ] With `FREE` token, response is `200` and `supportUrl` is `null`.
- [ ] With `CLASSIC` token, response is `200` and `supportUrl` is `null`.
- [ ] With `ELITE` token, response is `200` and `supportUrl` contains `SUPPORT_WHATSAPP_URL`.
- [ ] Invalid token does not break route and still returns `200` with `supportUrl: null`.

## 2. Resume Generation (`POST /resumes/generate`)
- [ ] `FREE`: force `targetLanguage` to `pt` even when request sends `en`/`es`.
- [ ] `FREE`: force `template_key` to `minimalist` even when request sends another template.
- [ ] `CLASSIC`: allow only `harvard|linkedin|modern`; invalid template falls back to `harvard`.
- [ ] `ELITE`: optimization output includes advanced keys (`atsScore`, `improvementTips`).
- [ ] Non-ELITE: advanced keys are not present in persisted resume data.
- [ ] Credit is consumed once per successful generation.
- [ ] Credit refund happens if optimization fails after consumption.

## 3. Resume Generation From File (`POST /resumes/generate-from-file`)
- [ ] `FREE`: persisted resume has `targetLanguage='pt'` and `template_key='minimalist'`.
- [ ] `CLASSIC`: restricted template policy applies as above.
- [ ] `ELITE`: advanced keys behavior applies as above.

## 4. Renderer Restrictions
- [ ] Resume with `plan='FREE'`: `POST /renderer/resume/:id/pdf` with `templateId=harvard` returns `400`.
- [ ] Resume with `plan='FREE'`: rendering with `templateId=minimalist` succeeds.
- [ ] Resume with `plan='PREMIUM'`: rendering with non-minimalist template succeeds.
- [ ] Output do template `minimalist` (FREE) não possui watermark/selo.

## 5. Billing Checkout + Webhook
- [ ] `POST /billing/checkout` accepts `packageId='pack_popular'`.
- [ ] `POST /billing/checkout` accepts `packageId='pack_elite'`.
- [ ] Approved webhook for `pack_popular`:
- [ ] credits increase
- [ ] `FREE -> CLASSIC`
- [ ] Approved webhook for `pack_elite`:
- [ ] credits increase
- [ ] plan becomes `ELITE` (no downgrade)
- [ ] Duplicate webhook does not credit twice.
- [ ] Webhook for unknown/non-approved payment returns received without credit.

## 6. Credits Endpoint (`GET /users/me/credits`)
- [ ] Returns `credits` and `accountPlan`.
- [ ] `accountPlan` is one of `FREE|CLASSIC|ELITE`.

## 7. Regression / Safety
- [ ] Full test suite passes (`npm test` in `api/`).
- [ ] Swagger examples match package ids and payloads.
- [ ] No legacy `hasApplinSeal` contract is required by API consumers.
