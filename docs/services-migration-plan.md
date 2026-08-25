# Migração do app operacional para `services/`

## Decisão arquitetural

O `website/` continua sendo o produto público de aquisição: landing pages,
conteúdo editorial, SEO, termos, privacidade e páginas institucionais.

O fluxo operacional deve viver em um pacote separado `services/` no root. Ele
terá ciclo de deploy independente e concentrará formulário, editor, preview,
checkout e acompanhamento operacional do pedido. Isso evita acoplar o site
editorial a `axios`, stores de edição, upload/OCR, polling e componentes de
currículo.

## Mapa do que existe hoje

### Migrar para `services/`

- `apps/front/src/components/services/`: formulário, planos e preview.
- `apps/front/src/components/curriculos/`: editor, tabs, preview e exportação.
- `apps/front/src/components/billing/` e `apps/front/src/hooks/useCheckout*`.
- `apps/front/src/services/`: billing, resumes, public draft, OCR e health.
- `apps/front/src/lib/`: API/BFF, billing, attribution, recovery, resume access,
  templates e defaults.
- `apps/front/src/store/curriculosFlowStore.ts` e estados diretamente usados no
  editor/checkout.
- Rotas operacionais `/servicos`, `/pedido/[orderId]` e retorno de pagamento.
- Assets de templates, currículo e upload necessários por esses fluxos.

### Não migrar

- Landing pages, blog, SEO, sitemap, robots e conteúdo editorial de `website/`.
- Componentes de marketing puramente visuais, quando não forem dependência do
  formulário operacional.
- Fluxos removidos de aplicativo: `/app`, autenticação, histórico/reuse de kits,
  componentes `kit/`, `app-auth.service.ts`, stores de conta e APIs de app.
- Fluxos de campanhas desativados e qualquer chamada a `/email-campaigns`.

### API que permanece

- Geração pública de currículo e drafts.
- Edição pública protegida por `publicEditToken`.
- Checkout e webhook Mercado Pago.
- Geração de PDF/DOCX, kits e envio por SES com links S3 permanentes.
- `candidate_profiles`, que continua sendo dependência ativa do formulário,
  ownership, checkout e artefatos.

## Implementação concluída

1. `apps/front` foi movido para `services/` preservando o código operacional mínimo.
2. Rotas e serviços exclusivos do app/campanhas foram removidos.
3. Checkout, retorno e CTAs apontam para `/servicos`.
4. Build e testes do pacote migrado e do website foram validados.
5. CI/CD e Docker usam `applin-services` e o serviço `services`.
6. Redirects, links editoriais e `FRONTEND_URL` usam o domínio operacional
   `services.applin.com.br`.

## Critério de exclusão atendido

O diretório antigo não existe mais. As referências históricas em documentos de
planejamento devem ser lidas como contexto e não como configuração executável.
