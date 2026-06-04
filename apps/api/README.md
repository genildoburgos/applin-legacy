# API Applin (NestJS)

Serviço de backend NestJS encarregado do motor de otimização de currículos com IA, validações factuais, geração de arquivos PDF/DOCX e fluxos transacionais de pagamento do Applin.

---

## 1. Responsabilidades Ativas do Backend

- **Geração Pública com IA:** Parsing de PDF/DOCX (ou texto bruto) e integração com Google Gemini para reescrever as experiências profissionais alinhadas a requisitos de uma vaga.
- **Validações de Integridade Factual:** Detecção automática de alucinações de IA (adição de empresas, formação ou datas não presentes no currículo original).
- **Exportação e Renderização:** Geração de preview HTML em tempo real e compilação do arquivo PDF final (via Gotenberg) e documento DOCX.
- **Processamento de Checkout:** Criação de preferências de pagamento e validação de assinaturas de webhook do Mercado Pago.
- **Despacho Just-in-Time:** Upload dos arquivos processados no S3 e envio do e-mail do pedido contendo URLs assinadas via Resend.
- **Métricas & Alertas:** Rastreamento de uso de CPU/RAM, latências de endpoint e alertas de erro enviados para o Telegram.

---

## 2. Estrutura de Módulos

O `AppModule` orquestra os seguintes domínios operacionais:
- `AiModule` (Integração com Gemini API, agentes de extração, otimização e score ATS).
- `ResumesModule` (Gerenciamento e atualização de currículos em DynamoDB).
- `BillingModule` (Preferências Mercado Pago, status de pedidos e webhook HMAC).
- `AppConfigModule` (Parâmetros gerais de WhatsApp de suporte e preço Micro-SaaS).
- `DynamoDBModule` & `AwsModule` (Integração S3 e client DynamoDB).
- `RendererModule` (PDF Puppeteer Renderer e gerador DOCX).

---

## 3. Endpoints Públicos (Micro-SaaS)

### Currículos e Otimização
*   `POST /resumes/public/generate` - Inicia a otimização com IA (protegido por IP Throttling de 3 req/h).
*   `PATCH /resumes/public/:id` - Atualiza alterações parciais feitas no editor online (requer o header `x-resume-edit-token`).

### Faturamento e Notificação
*   `POST /billing/public-checkout` - Cria a preferência de checkout para Pix ou Cartão.
*   `GET /billing/public-order/:orderId` - Retorna o status de pagamento do pedido e links assinados temporários de download do S3.
*   `POST /billing/webhook` - Webhook público de notificações do Mercado Pago.

### Administração
*   `GET /admin/transactions` - Listagem de transações com suporte a fallbacks para pagamentos do SaaS legado (requer autenticação JWT de Admin).
*   `GET /admin/notifications/telegram/status` - Verifica status do bot de telemetria.

---

## 4. Como Executar os Testes

Para garantir que nenhuma alteração quebre as regras críticas de faturamento e geração:
```bash
# Executar todos os testes
npm run test

# Executar testes unitários do serviço de faturamento
npm run test -- src/core/billing/test/billing.service.spec.ts
```

---

## 5. Referências de Documentação
- **Documentação de Negócio do Micro-SaaS:** [docs/micro-saas.md](../../docs/micro-saas.md)
- **Referência Completa de Contratos API:** [docs/api_reference.md](../../docs/api_reference.md)
