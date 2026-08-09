# V2-003 — Eventos e manifesto de traduções

**Versão:** `1.0.0`. Somente o integrador modifica `pt.json`, `en.json` e `es.json`.

Envelope: `event`, `eventVersion`, `eventId`, `occurredAt`, `anonymousSessionId`, `resumeId`, `locale` e `surface`. Permitem-se apenas IDs opacos, enums, locale, surface, origem normalizada, oferta, método, modo, duração, tentativa e resultado. É proibido PII, currículo, vaga, IP, token, URL sensível, preço associado a usuário ou segredo. `eventId` é determinístico por fato (`resumeId + contentVersion + event + decision`) e consumidores deduplicam retries.

Preservar eventos existentes de checkout/pagamento. Novos eventos: `canvas_started`, `canvas_goal_selected`, `resume_source_selected`, `resume_draft_created`, `extraction_started`, `extraction_completed`, `offer_presented`, `free_option_selected`, `paid_offer_selected`, `checkout_started`, `payment_returned`, `payment_confirmed`, `generation_queued`, `generation_completed`, `generation_failed` e `generation_recovered`. Fatos de backend são emitidos após persistência.

Manifesto inicial:

| Chave | PT | EN | ES | Superfície |
|---|---|---|---|---|
| `canvas.goal.existing` | Quero melhorar um currículo que já tenho | I want to improve a resume I already have | Quiero mejorar un currículum que ya tengo | Canvas |
| `canvas.goal.scratch` | Quero criar meu currículo do zero | I want to create my resume from scratch | Quiero crear mi currículum desde cero | Canvas |
| `canvas.review.title` | Confira o que encontramos | Review what we found | Revisa lo que encontramos | Canvas |
| `canvas.offer.complete` | Currículo completo | Complete resume | Currículum completo | Canvas |
| `canvas.offer.pdfOnly` | Baixar em PDF | Download as PDF | Descargar en PDF | Canvas |
| `canvas.offer.free` | Continuar gratuitamente e ver a prévia | Continue for free and see the preview | Continuar gratis y ver la vista previa | Canvas |
| `canvas.status.processing` | Estamos preparando seu currículo | We are preparing your resume | Estamos preparando tu currículum | Resultado |
| `canvas.payment.awaitingGeneration` | Pagamento confirmado. Estamos preparando seu currículo. | Payment confirmed. We are preparing your resume. | Pago confirmado. Estamos preparando tu currículum. | Resultado |
