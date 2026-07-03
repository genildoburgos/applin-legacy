# Motor de Renderização de Currículos (Gotenberg & S3)

O valor central do Applin é transformar um JSON bruto e otimizado em um documento visualmente profissional, mas que ainda se comporte como texto puro para os robôs recrutadores. Isso é feito combinando o Motor Chromium do Gotenberg com o armazenamento privado na AWS S3.

---

## 1. O Serviço de Renderização (`GotenbergPdfService`)

Localizado em `apps/api/src/infrastructure/renderer/services/gotenberg-pdf.service.ts`, este serviço é responsável por converter HTML em PDF e screenshots.

### Fluxo de Geração do PDF
1.  A API recebe os dados otimizados do candidato (JSON ATS).
2.  Os dados são injetados num template React/HTML (ex: Harvard).
3.  O template é compilado em uma string HTML pura (server-side).
4.  O HTML é enviado como `FormData` para a rota `/forms/chromium/convert/html` do Gotenberg.
5.  O Gotenberg renderiza o HTML com Chromium e retorna o PDF como Buffer.
6.  O Buffer é enviado diretamente para o S3 (sem salvar em disco na VPS).

### Estratégia "Anti-Quebra" (Margins & CSS Page Size)
ATS parsers falham quando o layout tem colunas quebradas ou margens do navegador impressas. Para garantir precisão:
1.  **Margin Zero Absoluto:** O backend envia parâmetros forçando margens 0 (`marginTop`, `marginBottom`, `marginLeft`, `marginRight`) ao Gotenberg.
2.  **CSS é a Lei (`preferCssPageSize: true`):** Impede o Chromium de cortar o papel em formato Letter americano. O papel obedece ao CSS interno do HTML gerado (ex: `@page { size: A4; margin: 15mm; }`).

### Resiliência e Retentativas
O `GotenbergPdfService` implementa um padrão de retry robusto:

| Parâmetro | Valor |
|-----------|-------|
| Tentativas máximas | **3** |
| Timeout base | Configurável via `GOTENBERG_TIMEOUT_MS` (padrão no `.env.example`: **20s**, fallback no código: **45s**) |
| Timeout na 1ª tentativa | `requestTimeoutMs × 1` |
| Timeout na 2ª e 3ª tentativas | `requestTimeoutMs × 1.5` (bônus de tolerância) |
| Intervalo entre tentativas | **1.500ms** |
| Abort via | `AbortController` (cancela fetch se timeout excedido) |

Se todas as tentativas falharem, lança `InternalServerErrorException`.

---

## 2. Metadados Nativos e Propriedades do PDF

Um diferencial do SaaS é entregar o PDF com metadados ocultos nativos. O método `createMetadata(candidateId)` gera um JSON injetado via cabeçalho `metadata` do Gotenberg:

```json
{
  "Author": "<candidateId>",
  "Creator": "applin",
  "Producer": "applin",
  "Title": "resume-<candidateId>",
  "Subject": "Professional Resume",
  "Keywords": "resume, ats, applin",
  "CreateDate": "D:20250608120000",
  "ModDate": "D:20250608120000",
  "PDFVersion": 1.7
}
```

Esses metadados não são visíveis no layout impresso, mas quando softwares como Gupy ou Kenoby leem as propriedades do arquivo em disco, categorizam a procedência e validam a integridade do currículo.

---

## 3. Screenshots para Preview (Paywall)

Na rota `/canvas`, quando o cliente faz o teste gratuito, ele recebe um preview visual do currículo (com blur/paywall). Isso é gerado pelo método `generateScreenshotFromHtml()`:

*   **Rota do Gotenberg:** `/forms/chromium/screenshot`
*   **Dimensão padrão:** 1080×1080 pixels
*   **Conversão para polegadas:** O Gotenberg espera dimensões em polegadas. O código divide os pixels por 96 (DPI padrão do Chromium): `width = (1080 / 96).toString()`.
*   **Formato de saída:** PNG (padrão do Gotenberg para screenshots).
*   **Timeout:** Usa o mesmo `requestTimeoutMs` da configuração, sem retentativas (single attempt).

---

## 4. Nuvem Privada (AWS S3) e Segurança de Entrega

### Upload
O `S3Service` (`apps/api/src/infrastructure/aws/s3/s3.service.ts`) recebe os Buffers gerados pelo Gotenberg e faz upload direto para o bucket privado:
*   **Método:** `uploadBufferWithKey(buffer, key, contentType)` — envia o Buffer direto em memória para o S3 (sem persistir em disco na VPS).
*   **Bucket:** Configurado via `PROVIDER_BUCKET` (ACL Private, sem acesso público).
*   **Chaves de acesso:** `PROVIDER_ACCESS_KEY_ID`, `PROVIDER_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`.

### Presigned URLs (Download Seguro)
Para entrega dos documentos ao cliente:
*   **Método:** `getPresignedDownloadUrl(key, expiresInSeconds, disposition)`
*   **Expiração padrão:** **604.800 segundos (7 dias exatos)**.
*   **Limites de segurança:** Mínimo 60s, máximo 604.800s (7 dias, limite da AWS).
*   **Disposition:** `attachment` para downloads (força "Salvar como").
*   **Uso:** Essas URLs são anexadas nos e-mails de entrega (Amazon SES) e retornadas na rota `GET /billing/public-order/:orderId`. Após 7 dias, a URL expira e o arquivo fica inacessível.

### Fluxo Completo (Webhook → Entrega)
```
[Webhook MP: payment.approved]
       │
       ├─ 1. Marca transação como PROCESSING
       │
       ├─ 2. Renderiza PDF via Gotenberg → Buffer
       │
       ├─ 3. Gera DOCX via DocxGeneratorService → Buffer
       │
       ├─ 4. Upload de ambos para S3 (uploadBufferWithKey)
       │
       ├─ 5. Gera Presigned URLs (7 dias)
       │
       ├─ 6. Envia e-mail de entrega via Amazon SES (com links)
       │
       ├─ 7. Marca transação como APPROVED_CREDITED
       │
       └─ 8. Agenda funil de e-mails pós-venda
```

---

## 5. Configuração do Gotenberg (Docker)

O serviço Gotenberg roda como container Docker com os seguintes parâmetros de produção:

```yaml
gotenberg:
  image: gotenberg/gotenberg:8
  container_name: applin-gotenberg
  command:
    - "gotenberg"
    - "--api-port=3000"
    - "--libreoffice-disable-routes"    # Desativa conversão Office (não usado)
    - "--pdfengines-disable-routes"     # Desativa engines extras
    - "--chromium-clear-cache"          # Limpa cache entre renderizações
    - "--chromium-clear-cookies"        # Limpa cookies (segurança)
    - "--chromium-disable-javascript=false"  # JS habilitado (templates React)
  shm_size: "256m"                      # Shared memory para Chromium
  mem_limit: 512m
  cpus: 1.0
```

---

## 6. Variáveis de Ambiente

| Variável | Valor Padrão | Descrição |
|----------|-------------|-----------|
| `GOTENBERG_URL` | `http://localhost:3333` | URL interna do Gotenberg |
| `GOTENBERG_TIMEOUT_MS` | `20000` (no .env.example) | Timeout base para renderização |
| `PROVIDER_BUCKET` | — | Nome do bucket S3 privado |
| `PROVIDER_ACCESS_KEY_ID` | — | AWS Access Key |
| `PROVIDER_SECRET_ACCESS_KEY` | — | AWS Secret Key |
| `AWS_SESSION_TOKEN` | — | Token de sessão AWS (se STS) |
| `AWS_REGION` | `us-east-2` | Região AWS |

---

## 7. Correlação de Requests

O `GotenbergPdfService` propaga o `x-request-id` do contexto HTTP atual (via `RequestContext.getRequestId()`) nos headers de cada chamada ao Gotenberg. Isso permite rastrear uma geração de PDF desde a requisição original do frontend até o log do container Gotenberg.
