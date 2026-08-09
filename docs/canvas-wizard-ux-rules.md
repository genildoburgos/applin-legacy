# Canvas UX Wizard — Regras e Padrões de Implementação

> **Leia este documento antes de qualquer implementação no fluxo de canvas.** Ele é a fonte da verdade sobre design system, arquitetura, objetivo de conversão e regras de UI do wizard de geração de currículos do Applin.

---

## 0. Objetivo de Negócio e Conversão

O canvas é o **funil de conversão central do produto**. A jornada completa tem duas fases:

**Fase 1 — Coleta (wizard de etapas):** O usuário preenche dados em micro-etapas lineares. O objetivo é chegar ao fim do wizard com o mínimo de atrito. Cada etapa remove distrações e exige apenas uma decisão.

**Fase 2 — Geração e Paywall (resultado):** Após submeter o e-mail, a IA processa o currículo (60s) e exibe:
- Score de compatibilidade ATS (0–100)
- Resumo personalizado do que foi otimizado
- Preview do currículo otimizado (visível mas bloqueado para download)
- Melhorias identificadas (parcialmente bloqueadas)
- Palavras-chave incorporadas (parcialmente bloqueadas)
- Relatório completo (bloqueado)

O **paywall** é suave: o usuário vê o resultado, mas só baixa os arquivos após pagamento. Isso cria desejo antes de pedir dinheiro.

### Ofertas disponíveis
| Código | Conteúdo | Preço (BR) | Preço (US) |
|--------|----------|-----------|-----------|
| `COMPLETE` | PDF + DOCX editável + Relatório ATS completo | `BILLING_MICRO_SAAS_PRICE` env | `STRIPE_MICRO_SAAS_PRICE_USD` env |
| `PDF_ONLY` | Apenas PDF (sem DOCX, sem relatório) | ~50% do COMPLETE | ~50% do COMPLETE |

**Regra:** Nunca hardcode preços. Usar sempre `formatOfferPrice('COMPLETE' | 'PDF_ONLY', billingRegion, i18n.language)` de `@/lib/billing`.

### Detecção de região de cobrança
- Hook `useBillingRegion()` — retorna `'BR'` ou `'US'`
- BR → Mercado Pago (PIX + cartão)
- US → Stripe (cartão)
- A detecção é feita por timezone/idioma do browser no cliente

---

## 1. Visão Geral do Fluxo Completo

O canvas é um **wizard de micro-etapas lineares** inspirado no Aragon.ai. Cada etapa ocupa a tela inteira, sem distrações. O usuário navega para frente com o botão fixo no footer e para trás com o botão "Voltar" no topo do conteúdo.

### Arquivos principais — Fase 1 (Wizard de coleta)
| Arquivo | Responsabilidade |
|---------|-----------------|
| `apps/front/src/app/(pt)/canvas/page.tsx` | Página que instancia o wizard. Sem `RootHeader` — o header é interno ao `CanvasFlow` |
| `apps/front/src/components/canvas/CanvasFlow.tsx` | Orquestrador: estado global, navegação, validação, header Aragon, footer fixo, exit view |
| `apps/front/src/components/curriculos/GuidedHeroForm.tsx` | Renderiza o conteúdo de cada etapa baseado em `visibleStep` |

### Arquivos principais — Fase 2 (Geração e resultado)
| Arquivo | Responsabilidade |
|---------|-----------------|
| `apps/front/src/app/(pt)/canvas/resultado/page.tsx` | Página do resultado. Usa header Aragon-style próprio (barra 100%, sem X, com "Nova análise") |
| `apps/front/src/components/canvas/ResultFlow.tsx` | Orquestra geração via API, lifecycle de estados, reveal animado, paywall e footer fixo de conversão |
| `apps/front/src/components/canvas/GeneratingSteps.tsx` | Tela de carregamento animada durante a geração (dentro do shell do wizard) |
| `apps/front/src/components/canvas/SkeletonPreview.tsx` | Preview do currículo atual exibido na etapa `resume_input` (coluna direita desktop) |

---

## 2. Etapas do Wizard — Tipo e Ordem

```typescript
// CanvasFlow.tsx
export type CanvasStep =
  | 'resume_method'    // Etapa 1: Como enviar o currículo? (arquivo ou texto)
  | 'resume_input'     // Etapa 2: Upload/input do currículo atual
  | 'job_method'       // Etapa 3: Como inserir a vaga? (texto, OCR, exemplo)
  | 'job_input'        // Etapa 4: Input da descrição da vaga (textarea grande, sem botão expandir)
  | 'language'         // Etapa 5: Escolha do idioma (lista vertical de cards)
  | 'template'         // Etapa 6: Escolha do modelo de design (grid 2 colunas com preview)
  | 'generation_mode'  // Etapa 7: Modo de otimização (lista vertical de cards)
  | 'email_delivery';  // Etapa 8: E-mail para entrega (sem seletor de idioma)

export const STEPS_ORDER: CanvasStep[] = [
  'resume_method',
  'resume_input',
  'job_method',
  'job_input',
  'language',
  'template',
  'generation_mode',
  'email_delivery',
];
```

**Regra:** Nunca altere a ordem de `STEPS_ORDER` sem revisar a lógica de progresso da barra (`STEPS_ORDER.indexOf(step)`) e a validação de cada etapa em `isStepValid`.

---

## 3. Estado Global do Wizard (`CanvasFlow.tsx`)

Todos os estados ficam em `CanvasFlow.tsx` e são passados via props para `GuidedHeroForm`:

```typescript
// Navegação
const [step, setStep] = useState<CanvasStep>('resume_method');

// Currículo
const [sourceMode, setSourceMode] = useState<'file' | 'rawText' | null>(null);
const [rawText, setRawText] = useState('');
const [file, setFile] = useState<File | null>(null);
const [fileName, setFileName] = useState<string | null>(null);

// Vaga
const [jobMode, setJobMode] = useState<'text' | 'ocr' | 'example'>('text');
const [jobDescription, setJobDescription] = useState('');

// Preferências
const [targetLanguage, setTargetLanguage] = useState<'pt' | 'en' | 'es'>('pt');
const [selectedTemplate, setSelectedTemplate] = useState('harvard');
const [generationMode, setGenerationMode] = useState<'fast' | 'deep'>('deep');

// UI
const [exitModalOpen, setExitModalOpen] = useState(false);
const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);
const [email, setEmail] = useState('');
```

### Persistência de estado (draft recovery)
- `saveCanvasFormDraft()` persiste todos os campos no `localStorage` a cada mudança (via `useEffect`)
- `loadCanvasFormDraft()` restaura no mount — inclusive o `canvasStep` atual
- Arquivo de currículo é salvo no IndexedDB via `saveDraftFile()` / `loadDraftFile()`
- TTL de 24h. Se expirado, redireciona para `resume_method`
- Se há sessão ativa no localStorage ao entrar em `/canvas`, redireciona automaticamente para `/canvas/resultado` (exceto `?new=true`)

---

## 4. Validação de Etapas (`isStepValid`)

A lógica `isStepValid` (useMemo em `CanvasFlow.tsx`) define quando o botão "Continuar" fica habilitado:

```typescript
case 'resume_method': return sourceMode !== null;
case 'resume_input':
  if (sourceMode === 'file') return !!file && !isResumeOcrProcessing;
  if (sourceMode === 'rawText') return rawText.trim().length >= 100;
  return false;
case 'job_method': return jobMode !== null;
case 'job_input':
  if (jobMode === 'text' || jobMode === 'ocr') return jobDescription.trim().length >= MIN_JOB_DESCRIPTION_LENGTH;
  if (jobMode === 'example') return jobDescription.trim().length > 0;
  return false;
case 'language': return ['pt', 'en', 'es'].includes(targetLanguage);
case 'template': return !!selectedTemplate;
case 'generation_mode': return true; // Sempre válido — tem default = 'deep'
case 'email_delivery': return emailValido;
// IMPORTANTE: todo novo case deve ser explícito. O default retorna false.
```

**Armadilha conhecida:** se esquecer o `case 'generation_mode'`, o botão fica permanentemente desabilitado nessa etapa (o `default` retorna `false`). Sempre adicionar o case explicitamente.

---

## 5. Layout do Header (Aragon-style) — Wizard e Resultado

O header é **idêntico** em ambas as páginas (`/canvas` e `/canvas/resultado`), com uma diferença: na página de resultado, a barra está travada em 100% e o botão X é substituído por "Nova análise".

```tsx
<header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
  <div className="container mx-auto flex h-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">

    {/* 1. Logo — esquerda, shrink-0 */}
    <Logo variant="applin" ... className="md:hidden" />      {/* mobile */}
    <Logo variant="curriculos" ... className="hidden md:block" /> {/* desktop */}

    {/* 2. Barra de progresso — flex-1 min-w-0, NUNCA absolute */}
    <div className="flex-1 min-w-0 mx-2 sm:mx-4">
      <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-3 rounded-full overflow-hidden border border-zinc-200/10">
        <div
          className="bg-gradient-to-r from-orange-500 via-brand to-yellow-400 h-full transition-all duration-300 rounded-full"
          style={{ width: `${((STEPS_ORDER.indexOf(step) + 1) / STEPS_ORDER.length) * 100}%` }}
        />
      </div>
    </div>

    {/* 3. Botão direita — shrink-0 */}
    {/* Wizard: <X> sem borda, sem fundo */}
    {/* Resultado: <Link href="/canvas?new=true">Nova análise</Link> */}

  </div>
</header>
```

### Regras críticas do header
- A barra usa `flex-1 min-w-0` — **nunca** usar `absolute left-1/2 -translate-x-1/2`. O posicionamento absoluto sobrepõe a logo em telas < 400px.
- A logo tem `shrink-0` — nunca encolhe.
- O botão direito tem `shrink-0` — nunca encolhe.
- Progresso sempre calculado dinamicamente via `STEPS_ORDER.indexOf(step)`.
- Na página de resultado, a barra fica hardcoded em `width: '100%'` (todos os passos completos).
- A página `canvas/page.tsx` **não usa** `RootHeader`. O header é interno ao `CanvasFlow`.
- A página `canvas/resultado/page.tsx` **não usa** `RootHeader`. Tem seu próprio header inline.

---

## 6. Footer Fixo (Sticky Bottom CTA) — Padrão Unificado

O mesmo padrão visual de footer fixo é usado tanto no wizard (botão "Continuar") quanto na página de resultado (botão de desbloqueio). Ambos são `fixed bottom-0`.

### Wizard (`CanvasFlow.tsx`)

```tsx
<div className="fixed bottom-0 left-0 right-0 z-40 bg-background/85 backdrop-blur-md border-t border-border/40 py-4 px-4 shadow-[0_-12px_30px_-5px_rgba(217,154,0,0.06)]">
  {/* Linha brilho brand no topo */}
  <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-brand/35 to-transparent" />

  <div className="w-full max-w-xs mx-auto flex flex-col gap-2">
    <Button variant="brand" disabled={!mounted || !isStepValid || isGenerating} ...>
      {/* Label contextual — ver tabela abaixo */}
    </Button>
    {/* Nota legal — só em email_delivery */}
    {step === 'email_delivery' && (
      <p className="text-center text-[9px] text-muted-foreground/80 leading-relaxed">
        {t('canvas.preGenerationNotice')}
      </p>
    )}
  </div>
</div>
```

**Label do CTA do wizard:**
| Condição | Label |
|----------|-------|
| `isGenerating` | "Otimizando..." + spinner `Loader2` |
| `exitModalOpen` | "Ver meu currículo otimizado" |
| `step === 'email_delivery'` | "Analisar meu currículo" |
| demais steps | "Continuar" |

### Resultado (`ResultFlow.tsx`)

O footer de resultado só aparece quando `status === 'complete'`. Contém:
1. **CTA primário** — `COMPLETE` offer (PDF + DOCX + Relatório)
2. **Downsell** — `PDF_ONLY` offer (link underline) + ícone de cupom
3. **Input de cupom** — expande acima do botão quando ativo

```tsx
{status === 'complete' && (
  <div className="fixed bottom-0 left-0 right-0 z-40 bg-background/90 backdrop-blur-md border-t border-border/40 py-4 px-6 shadow-...">
    <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-brand/35 to-transparent" />
    <div className="w-full max-w-sm mx-auto flex flex-col gap-2">

      {/* Cupom — aparece acima quando showCouponInput */}
      {checkout.showCouponInput && ( <Input + botão remover /> )}

      {/* Botão principal — texto sem uppercase para caber em telas pequenas */}
      <Button variant="brand" className="text-sm font-bold ...">
        <FileText /> {t('canvas.unlockCompleteResumePrice', { price: completePriceLabel })}
      </Button>

      {/* Linha downsell */}
      <div className="flex items-center justify-center gap-2">
        <button onClick={handlePdfOnlyCheckout}>
          {t('canvas.pdfOnlyDownsellCta', { price: pdfOnlyPriceLabel })}
        </button>
        {!showCouponInput && <Tag onClick={() => setShowCouponInput(true)} />}
      </div>
    </div>
  </div>
)}
```

### Regras críticas do footer
- Container interno: `w-full max-w-sm mx-auto` com `px-6` no wrapper externo — **nunca** usar `pl-12` assimétrico para compensar o avatar do browser.
- Botão de resultado: **sem** `uppercase tracking-[0.1em]` — o texto do preço é longo e vaza em telas de 360px com uppercase.
- O `pb-36` no container principal da página de resultado compensa a altura do footer fixo.

---

## 7. Tela de Saída (Exit View)

Ao clicar no `X`, **não usar modal**. Ativa `exitModalOpen = true` que renderiza inline:
- Exibe depoimento rotativo (`activeTestimonialIndex` incrementa a cada clique no `X`)
- CTA primário no footer: "Ver meu currículo otimizado" → fecha exit view
- CTA secundário no conteúdo: "Sair do formulário" → `router.push('/')`

Depoimentos fixos em `EXIT_TESTIMONIALS[]`:
- Gabriel Silva — Analista de Suporte
- Dimas Casemiro — Analista de Marketing Digital
- Vitor Silvestre — Estagiário de Engenharia de Dados
- Paula Andreza — Engenheira de Alimentos

---

## 8. Padrão de Renderização em `GuidedHeroForm.tsx`

```typescript
// Flags de visibilidade — um bloco por etapa
const showResumeMethod   = visibleStep === 'resume_method';
const showResumeInput    = visibleStep === 'resume_input';
const showJobMethod      = visibleStep === 'job_method';
const showJobInput       = visibleStep === 'job_input';
const showLanguage       = visibleStep === 'language';
const showTemplate       = visibleStep === 'template';
const showGenerationMode = visibleStep === 'generation_mode';
const showEmailDelivery  = visibleStep === 'email_delivery';
```

Cada etapa renderiza com:
```tsx
{showXxx && (
  <div className="space-y-4 animate-in fade-in duration-300">
    {/* conteúdo */}
  </div>
)}
```

---

## 9. Design System de Cards — PADRÃO OBRIGATÓRIO

> **REGRA CRÍTICA:** Todas as telas de seleção de opções simples usam **lista vertical de cards horizontais**. Nunca usar `aspect-square` para seletores de texto/ícone.

### ✅ Padrão correto — Selector Card (referência: `job_method`)

```tsx
<div
  onClick={() => onXxxChange?.('value')}
  className={cn(
    "flex items-center justify-between p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all",
    isSelected
      ? "border-brand bg-brand/5 shadow-md shadow-brand/5"
      : "border-border/60 bg-surface/30 hover:border-brand/30 hover:bg-brand/5"
  )}
>
  {/* Ícone + Texto (esquerda) */}
  <div className="flex items-center gap-3">
    <div className="h-10 w-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
      <SomeIcon size={20} />
    </div>
    <div>
      <h3 className="font-bold text-sm text-foreground">Título da opção</h3>
      <p className="text-[11px] text-muted-foreground/80 mt-0.5">Descrição curta</p>
    </div>
  </div>

  {/* Indicador de seleção: dot à direita */}
  <div className="h-4 w-4 rounded-full border border-border flex items-center justify-center shrink-0 ml-2">
    {isSelected && <div className="h-2.5 w-2.5 rounded-full bg-brand animate-in zoom-in duration-200" />}
  </div>
</div>
```

### ✅ Exceção permitida — Template Preview (etapa `template`)

Grid 2 colunas com cards de imagem. A imagem usa `aspect-[3/4]` (proporção de página real).

```tsx
<div className="grid grid-cols-2 gap-4 ...">
  {TEMPLATE_REGISTRY.map((tpl) => (
    <div key={tpl.id} onClick={...} className="flex flex-col rounded-3xl border overflow-hidden ...">
      {/* Indicador de seleção circular no canto */}
      <div className="absolute top-3.5 right-3.5 h-6 w-6 rounded-full ...">
        <Check className="h-3.5 w-3.5 stroke-[3]" />
      </div>
      {/* Preview da imagem do modelo */}
      <div className="relative w-full aspect-[3/4] bg-muted/20 overflow-hidden border-b">
        <img src={tpl.thumbnailPath} alt={tpl.displayName} className="h-full w-full object-cover object-top" />
      </div>
      {/* Nome e descrição */}
      <div className="p-3">
        <h4 className="font-bold text-xs sm:text-sm">{tpl.displayName}</h4>
        <p className="text-[9px] sm:text-[10px] text-muted-foreground/60 mt-0.5 line-clamp-1">{tpl.description}</p>
      </div>
    </div>
  ))}
</div>
```

### ✅ Exceção permitida — Vagas de Exemplo (etapa `job_input`)

Grid **2 colunas** com cards `aspect-square` contendo ícone no topo e título na base. Aceitável porque são cards compactos com apenas icon + label.

---

## 10. Estado Atual e Pendências de Refatoração

| Etapa | Estado do Design | Pendência |
|-------|-----------------|-----------|
| `resume_method` | ✅ Lista vertical correto | — |
| `resume_input` | ✅ File upload + textarea | — |
| `job_method` | ✅ Lista vertical correto | — |
| `job_input` | ✅ Grid 2 colunas (vagas exemplo) | — |
| `language` | 🔴 `aspect-square` — fora do padrão | **Refatorar para lista vertical** |
| `template` | ✅ Grid 2 colunas com image preview | — |
| `generation_mode` | 🔴 `aspect-square` — fora do padrão | **Refatorar para lista vertical** |
| `email_delivery` | ✅ Campo email + aviso LGPD | — |

### Como refatorar `language` e `generation_mode`

Substituir o grid atual pelos cards horizontais seguindo o padrão da Seção 9:

**`language`** — 3 cards verticais empilhados, cada um com:
- Ícone de bandeira ou código (`PT` / `EN` / `ES`) no quadrado de 40x40px
- Título: "Português" / "English" / "Español"
- Subtítulo: descrição curta
- Dot seletor à direita

**`generation_mode`** — 2 cards verticais empilhados, cada um com:
- Ícone `Brain` (profundo) ou `Zap` (rápido) no quadrado de 40x40px
- Badge "Recomendado" ou "Super Rápido" junto ao título
- Título: "Otimização Profunda" ou "Otimização Expressa"
- Subtítulo: descrição + tempo estimado
- Dot seletor à direita

---

## 11. Templates Disponíveis

Fonte: `apps/front/src/lib/template-registry.ts` — constante `TEMPLATE_REGISTRY`

```typescript
interface TemplateEntry {
  id: string;            // 'harvard' | 'minimalist' | 'professional' | 'linkedin' | 'modern'
  displayName: string;
  description: string;
  thumbnailPath: string; // '/modelos/<id>-thumb.png'
  largePath: string;     // '/modelos/<id>-large.png'
}
```

---

## 12. Checklist para Adicionar Nova Etapa

- [ ] 1. Adicionar literal ao tipo `CanvasStep` em `CanvasFlow.tsx`
- [ ] 2. Inserir na posição correta em `STEPS_ORDER`
- [ ] 3. Adicionar `case` no switch `CanvasStepHeading` (title + subtitle com `t()`)
- [ ] 4. Adicionar `case` no switch `CanvasStepHeadingFallback` (fallback title)
- [ ] 5. Adicionar `case` no `isStepValid` useMemo com regra booleana
- [ ] 6. Adicionar literal ao tipo `CanvasStep` local em `GuidedHeroForm.tsx`
- [ ] 7. Adicionar a flag `const showXxx = visibleStep === 'xxx'`
- [ ] 8. Renderizar o conteúdo com `{showXxx && (...)}` seguindo padrão de card da Seção 9
- [ ] 9. Declarar estado e handler em `CanvasFlow.tsx` se necessário
- [ ] 10. Passar novas props de `CanvasFlow` para `GuidedHeroForm`
- [ ] 11. Atualizar interface `GuidedHeroFormProps` com as novas props
- [ ] 12. Rodar `npx tsc --noEmit` em `apps/front` — zero erros antes de finalizar

---

## 13. Props Completas do `GuidedHeroForm`

```typescript
interface GuidedHeroFormProps {
  // Currículo
  jobDescription: string;
  rawText: string;
  sourceMode: 'file' | 'rawText' | null;
  fileName: string | null;
  onJobDescriptionChange: (value: string) => void;
  onRawTextChange: (value: string) => void;
  onFileChange: (file: File | null) => void;

  // Layout
  isFlat?: boolean;
  widthVariant?: 'default' | 'wide';
  profileMode?: boolean;
  emailNode?: React.ReactNode;

  // Vaga
  jobMode?: 'text' | 'ocr' | 'example';
  onJobModeChange?: (mode: 'text' | 'ocr' | 'example') => void;
  onSourceModeChange?: (mode: 'file' | 'rawText' | null) => void;

  // Preferências
  selectedTemplate?: string;
  onTemplateChange?: (templateId: string) => void;
  selectedLanguage?: 'pt' | 'en' | 'es';
  onLanguageChange?: (lang: 'pt' | 'en' | 'es') => void;
  generationMode?: 'fast' | 'deep';
  onGenerationModeChange?: (mode: 'fast' | 'deep') => void;

  // Wizard
  visibleStep?: CanvasStep;
  showJobLengthValidation?: boolean;
}
```

---

## 14. Integração Futura da API (`generation_mode`)

O campo `generationMode` é coletado mas **ainda não enviado para a API**. Quando integrar:

```typescript
// Em handleGenerateActual() (CanvasFlow.tsx), adicionar ao FormData:
formData.append('generationMode', generationMode);
```

O backend (`POST /resumes/public/generate` em `ResumesModule`) deverá repassar ao `OptimizationAgentService` com instrução de profundidade para o Gemini: `gemini-2.5-flash`.

- `'deep'` → reescrita completa + análise de competências + alinhamento máximo (~60s)
- `'fast'` → ajustes rápidos de formatação + palavras-chave urgentes (~15s)
