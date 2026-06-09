# Fluxo do Canvas — Geração, Preview e Conversão

O `/canvas` é a página central de conversão do Applin. Nela o usuário fornece seus dados, recebe a otimização gratuita com score ATS e, se satisfeito, paga R$ 9,90 para baixar PDF + DOCX + relatório completo.

---

## 1. Visão Geral do Ciclo de Vida

```
[Formulário] → [Geração IA] → [Preview + Score ATS] → [Paywall] → [Checkout MP] → [Entrega por e-mail]
```

O componente `CanvasFlow.tsx` (`apps/front/src/components/canvas/CanvasFlow.tsx`) orquestra todo o fluxo em uma única página SPA sem navegação entre rotas.

---

## 2. Estado do Formulário (Entrada)

O formulário coleta:

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `email` | string | ✅ | E-mail do candidato (validado por regex) |
| `jobDescription` | string | ✅ | Descrição da vaga-alvo (texto livre) |
| `file` | File | ⚠️ | Currículo em PDF/DOCX (ou `rawText`) |
| `rawText` | string | ⚠️ | Texto bruto do currículo (alternativa ao file) |
| `targetLanguage` | `pt` \| `en` \| `es` | ✅ | Idioma de saída (padrão: `pt`) |
| `selectedTemplate` | string | ✅ | Template visual (padrão: `harvard`) |

> O formulário exige **pelo menos um** entre `file` e `rawText`, mais o e-mail e a descrição da vaga.

O componente `GuidedHeroForm` renderiza a interface guiada de preenchimento.

---

## 3. Geração Pública (`POST /resumes/public/generate`)

Ao clicar "Gerar", o frontend envia um `FormData` para o backend:

```typescript
const formData = new FormData();
formData.append('file', file);           // ou rawText
formData.append('email', email);
formData.append('jobDescription', jobDescription);
formData.append('targetLanguage', targetLanguage);
formData.append('selectedTemplate', selectedTemplate);
formData.append('consentGiven', 'true'); // LGPD
```

### Pipeline no Backend
1. **Throttling:** Limite de 3 requisições por hora por IP.
2. **Shadow Profile:** Cria ou atualiza `candidate_profiles` com `userId = anon_{email_sanitizado}`.
3. **Extração (ExtractionAgentService):** Converte PDF/texto em JSON ATS estruturado.
4. **Otimização (OptimizationAgentService):** Adapta o JSON para a vaga-alvo com Gemini.
5. **Análise (AnalysisAgentService):** Calcula `alignmentScore` (0-100) e identifica melhorias.
6. **Persistência:** Salva resume no DynamoDB com `publicEditToken` único.
7. **Agendamento de E-mails:** Agenda régua de recuperação de paywall (se não pagar).

### Resposta
```typescript
interface PublicGenerateResponse {
  resumeId: string;
  previewData: Record<string, unknown>;   // JSON ATS otimizado
  analysis: ResumeAnalysis | null;        // Score e melhorias
  publicEditToken: string | null;         // Token para edição
}
```

---

## 4. Preview e Score ATS (Paywall)

Após geração, o Canvas exibe dois painéis:

### Painel Esquerdo — Análise
- **Compatibilidade com a vaga:** Score 0-100% com barra de progresso.
- **O que foi melhorado:** Lista de 2-3 melhorias estratégicas (título + descrição).
- **Palavras-chave incorporadas:** Primeiras 8 keywords visíveis; restante bloqueado.
- **Relatório completo (bloqueado):** Pontos fortes, lacunas e recomendações só após pagamento.

### Painel Direito — Preview Visual
- Renderização do currículo via `ResumePreviewCanvas` (iframe HTML do template).
- Troca de template em tempo real (salva no backend via `PATCH /resumes/public/:id`).
- Botão "Editar Informações" abre modal de edição (`EditResumeModal`).

---

## 5. Persistência de Estado (Resiliência)

### localStorage (24h TTL)
O Canvas persiste automaticamente o estado completo no `localStorage` sob a chave `applin_canvas_resume_state`:

```typescript
interface CanvasPersistedState {
  email: string;
  resumeId: string;
  publicEditToken: string;
  previewData: Record<string, unknown>;
  analysisData: ResumeAnalysis | null;
  selectedTemplate: string;
  targetLanguage: 'pt' | 'en' | 'es';
  jobDescription?: string;
  savedAt: number;   // Timestamp para verificar TTL de 24h
}
```

**Cenários cobertos:**
- F5 / Refresh da página → restaura o currículo gerado.
- Navegação para outra página e retorno → restaura.
- Redirect para Mercado Pago e retorno → restaura.
- Após 24h → limpa automaticamente e exige nova geração.

### sessionStorage (UTMs)
Os parâmetros UTM são capturados no mount e persistidos no `sessionStorage` para o checkout (ver `docs/guia-parametros-utm.md`).

### Recuperação por Link de E-mail
Nos e-mails de paywall recovery, o link contém `?resumeId=X&token=Y`. O Canvas detecta esses params e faz `GET /resumes/public/:id` com header `x-resume-edit-token` para restaurar a sessão completa.

---

## 6. Edição Pública (Sem Login)

O usuário pode editar o currículo gerado antes de pagar:

- **Header de autorização:** `x-resume-edit-token: <publicEditToken>`
- **Endpoint:** `PATCH /resumes/public/:resumeId` com body `{ data: updatedResumeData }`
- **Troca de template:** Salva automaticamente no backend ao selecionar novo template.
- **Modal de edição:** Permite alterar nome, experiências, skills, etc. Salva no servidor e atualiza localStorage.

---

## 7. Checkout (Mercado Pago)

### Fluxo
1. Usuário clica "Baixar PDF, DOCX e Relatório — R$ 9,90".
2. Frontend recupera UTMs do `sessionStorage`.
3. Chama `POST /billing/public-checkout` com: `email`, `resumeId`, `publicEditToken`, `returnUrl`, UTMs.
4. Backend cria preferência no Mercado Pago e retorna `{ initPoint, preferenceId, orderId }`.
5. `orderId` é salvo no `localStorage` (chave `applin_pending_order_id`) antes do redirect.
6. `window.location.href = data.initPoint` redireciona ao Mercado Pago.
7. Fallback de 8 segundos: se a navegação não ocorrer, libera o botão novamente.

### Retorno do Pagamento
Ao retornar do MP, o Canvas detecta `?payment_status=success|pending|failure` e redireciona para `/pedido/:orderId` para tracking limpo. O orderId é recuperado do `localStorage`.

---

## 8. Banner de Pedido Pendente

Se o usuário retorna ao Canvas com um `orderId` no `localStorage` (pagamento em andamento), um banner fixo aparece no rodapé:
- "Você tem um pedido em andamento" com link para `/pedido/:orderId`.
- Pode ser dispensado manualmente (remove do localStorage).

---

## 9. Funcionalidade "Gerar Novo"

O botão "Descartar e gerar novo currículo" limpa:
- `localStorage` (estado do canvas + orderId pendente)
- Todos os estados React (resumeId, previewData, analysis, email)
- Retorna ao formulário vazio.

---

## 10. Tratamento de Erros

| Cenário | Mensagem ao Usuário |
|---------|-------------------|
| Throttling (429) | "Você atingiu o limite de gerações gratuitas por hora. Aguarde alguns minutos." |
| Token expirado (recovery link) | "O link de acesso ao seu currículo expirou. Gere um novo." |
| Falha genérica na API | Mensagem do backend ou fallback genérico |
| Checkout falha | Alert com mensagem do backend |

---

## 11. Integração com Componentes

| Componente | Responsabilidade |
|-----------|-----------------|
| `CanvasFlow.tsx` | Orquestrador principal (estado, lógica, layout) |
| `GuidedHeroForm.tsx` | Formulário guiado de entrada |
| `ResumePreviewCanvas.tsx` | Preview visual do currículo (iframe HTML) |
| `EditResumeModal.tsx` | Modal de edição completa do currículo |
| `canvasRecovery.ts` | Utilitários de persistência e recuperação |

---

## 12. Endpoints Consumidos

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/resumes/public/generate` | Gera currículo otimizado (FormData) |
| GET | `/resumes/public/:resumeId` | Recupera sessão por link de e-mail |
| PATCH | `/resumes/public/:resumeId` | Salva edição (com `x-resume-edit-token`) |
| POST | `/resumes/public/:resumeId/preview-html` | Gera HTML para preview |
| POST | `/billing/public-checkout` | Cria preferência de pagamento |
