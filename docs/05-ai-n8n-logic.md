# 05 - AI & Automation Logic (n8n)

## 1. The Asynchronous Boundary (CRITICAL)
The NestJS backend NEVER processes PDFs, NEVER directly calls the Gemini AI API, and NEVER generates PDFs from HTML. 
All heavy lifting is offloaded to an external n8n instance. The backend's ONLY job regarding AI is to orchestrate HTTP Webhook calls and wait for callbacks.

## 2. Workflow 1: Extractor & AI Analyst (PDF ➡️ JSON)
When the user uploads a resume and job description:
1. **Trigger:** NestJS uploads the PDF to temporary storage/buffer and sends a POST Webhook to n8n containing the `resumeId`, file buffer/URL, and `jobDescription`.
2. **Execution (External):** n8n parses the PDF text. n8n sends the parsed text and job description to the Gemini 1.5 Flash API with a strict System Prompt.
3. **Callback:** n8n receives the JSON from Gemini and makes a POST request back to the NestJS API (`n8n.applin.com.br/webhooks/resume-analyzed`) containing the structured JSON.

## 3. Workflow 2: PDF Generation Factory (JSON ➡️ PDF)
When the user finishes editing the JSON and requests the final file:
1. **Trigger:** NestJS sends a POST Webhook to n8n containing the `resumeId`, the approved JSON, and a `hasWatermark` boolean.
2. **Execution (External):** n8n uses an HTML/Code node to inject the JSON data into a fixed ATS-friendly HTML template. If `hasWatermark` is true, it applies a CSS watermark class. It then sends the HTML to a Gotenberg container to convert it to a PDF.
3. **Callback:** n8n makes a POST request to NestJS (`n8n.applin.com.br/webhooks/resume-generated`) attaching the final PDF binary.

## 4. Webhook Security
- All incoming webhooks to the NestJS `/webhooks` endpoints MUST be validated using a custom header (`x-webhook-secret`).
- When writing backend webhook controllers, always implement this security check before parsing the payload.