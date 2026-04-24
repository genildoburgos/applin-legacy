# Plano de Implementação: Extração de Vagas por URL

Este documento detalha a estratégia técnica para implementar a extração automática de descrições de vagas a partir de URLs públicas na API Applin, sem o uso inicial de Inteligência Artificial.

## 1. Objetivo
Criar um endpoint `POST /jobs/extract-from-url` que receba o link de uma vaga e retorne o texto limpo e estruturado para revisão do usuário no front-end.

## 2. Definição da API

### Endpoint
`POST /jobs/extract-from-url`

### Payload
```json
{
  "url": "https://..."
}
```

### Resposta de Sucesso (200 OK)
```json
{
  "success": true,
  "source": "url",
  "extractedText": "Texto limpo da vaga...",
  "metadata": {
    "title": "...",
    "company": "...",
    "site": "...",
    "url": "..."
  }
}
```

### Resposta de Erro/Fallback (200 OK ou 4xx conforme regra)
```json
{
  "success": false,
  "code": "EXTRACTION_FAILED",
  "reason": "login_required | captcha_detected | forbidden | timeout | invalid_url | empty_content | unsupported_page",
  "message": "Não foi possível extrair automaticamente o conteúdo dessa vaga. Peça para o usuário colar a descrição manualmente."
}
```

## 3. Arquitetura e Componentes
- **Módulo**: `JobsModule` (`src/core/jobs`)
- **Controller**: `JobsController`
- **Service**: `JobsService` (contendo a lógica de scraping e limpeza)
- **Biblioteca de Parsing**: `cheerio` (para processamento eficiente do DOM)
- **Segurança**: Módulo nativo `dns` para validação de IP (anti-SSRF)

## 3. Segurança e Resiliência (SSRF & Timeouts)
Para evitar que a API seja usada como proxy para atacar redes internas ou IPs privados:
1.  **Resolução de DNS**: Antes de cada requisição, resolver o hostname da URL para um IP.
2.  **Validação de IP**: Bloquear a requisição se o IP pertencer a faixas privadas (RFC 1918), loopback (`127.0.0.1`), ou redes de metadados de cloud (AWS `169.254.169.254`).
3.  **Timeout**: Configurar `AbortController` com limite de **12 segundos** (balanceado entre 8-15s).
4.  **User-Agent**: Utilizar um User-Agent realista (ex: Chrome no Windows) para evitar bloqueios triviais de scraping.

## 4. Pipeline de Extração (Fluxo Determinístico)

### Fase 1: Requisição Segura
- Realiza o `fetch` da página respeitando no máximo 3 redirecionamentos.
- Verifica o `content-type` para garantir que é HTML (rejeitar PDFs/binários).
- Limita o tamanho do corpo da resposta a 1MB para evitar ataques de DoS (zip bombs/HTML gigantes).

### Fase 2: Extração Estruturada (Prioridade Máxima)
- Procurar por `<script type="application/ld+json">`.
- Tentar localizar o objeto do tipo `schema.org/JobPosting`.
- Se encontrado, extrair os campos: `title`, `hiringOrganization.name`, `jobLocation`, `description`.
- Converter o HTML do campo `description` do JSON-LD para texto puro mantendo quebras de linha.

### Fase 3: Extração de Conteúdo (Fallback de Scraping)
Se o JSON-LD não estiver presente:
1.  **Limpeza Prévia (Anti-Sujeira)**: Remover fisicamente da árvore DOM:
    - `script`, `style`, `noscript`, `iframe`, `svg`, `canvas`.
    - `header`, `footer`, `nav`, `aside`.
    - `form`, `button`, `input`.
    - Elementos com classes ou IDs que contenham: `cookie`, `banner`, `menu`, `sidebar`, `popup`, `modal`, `navigation`.
2.  **Identificação do Container**: Procurar sequencialmente por:
    - `main`, `article`, `[role="main"]`.
    - Classes comuns: `.job-description`, `.job-details`, `.description`, `.vaga-content`.
    - Fallback final: `body`.
3.  **Processamento de Blocos**: Injetar `\n` antes de tags de bloco (`div`, `p`, `li`, `br`, `h1-h6`) para garantir que o texto não "cole" após a extração.

### Fase 4: Limpeza e Normalização (Qualidade Visual)
Para evitar "texto feio" no front-end:
1.  **Espaços Horizontais**: Substituir múltiplos espaços por um único.
2.  **Quebras de Linha Verticais**: Substituir 3 ou mais quebras de linha consecutivas por apenas 2 (`\n\n`), mantendo a estrutura de parágrafos.
3.  **Trim**: Remover espaços no início e fim de cada linha.
4.  **Validação de Qualidade**: Se o texto resultante tiver menos de 200 caracteres ou parecer ser apenas um erro (ex: "Habilite o JavaScript"), acionar o erro de extração.

## 5. Tratamento de Erros e Fallback Manual
O endpoint retornará um JSON padronizado para que o front-end saiba quando oferecer o campo de colagem manual:

| Código | Motivo | Ação do Front-end |
| :--- | :--- | :--- |
| `EXTRACTION_FAILED` | Timeout, Captcha, Login, Forbidden | Mostrar erro e focar campo manual. |
| `INVALID_URL` | URL malformada ou protocolo inválido | Solicitar correção da URL. |
| `FORBIDDEN_NETWORK` | URL aponta para IP privado/interno | Erro de segurança. |

## 6. Estrutura de Arquivos Sugerida
- `src/core/jobs/jobs.module.ts`
- `src/core/jobs/jobs.controller.ts`
- `src/core/jobs/jobs.service.ts`
- `src/core/jobs/dto/extract-job.dto.ts`
- `src/core/jobs/utils/ssrf-validator.util.ts`
- `src/core/jobs/utils/text-cleaner.util.ts`

## 7. Plano de Testes
- **Unitários**: Testar as funções de limpeza de texto com HTMLs "sujos" pré-definidos.
- **Integração**: Testar o endpoint com URLs mockadas (usando `nock` ou similar) para simular:
  - Página com JobPosting válido.
  - Página sem JobPosting, mas com classe `.description`.
  - Página protegida por login (redirect).
  - Página com captcha.
  - Timeout forçado.
- **Segurança**: Testar envio de `http://localhost:3000` para validar o bloqueio SSRF.
