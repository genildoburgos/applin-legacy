# Canvas UX Wizard — Regras e Padrões de Implementação

> **Leia este documento antes de qualquer implementação no fluxo de canvas.** Ele é a fonte da verdade sobre o design system, arquitetura e regras de UI do wizard de geração de currículos do Applin.

---

## 1. Visão Geral do Fluxo

O canvas é um **wizard de micro-etapas lineares** inspirado no Aragon.ai. Cada etapa ocupa a tela inteira, sem distrações. O usuário navega para frente com o botão "Continuar" no footer fixo e para trás com o botão "Voltar" no topo do conteúdo.

### Arquivos principais
- **Orquestrador:** `apps/front/src/components/canvas/CanvasFlow.tsx`
- **Conteúdo de cada etapa:** `apps/front/src/components/curriculos/GuidedHeroForm.tsx`
- **Página que instancia o Canvas:** `apps/front/src/app/(pt)/canvas/page.tsx`

---

## 2. Tipo e Ordem das Etapas

```typescript
// CanvasFlow.tsx
export type CanvasStep =
  | 'resume_method'    // Etapa 1: Como enviar o currículo? (arquivo ou texto)
  | 'resume_input'     // Etapa 2: Upload/input do currículo atual
  | 'job_method'       // Etapa 3: Como inserir a vaga? (texto, OCR, exemplo)
  | 'job_input'        // Etapa 4: Input da descrição da vaga
  | 'language'         // Etapa 5: Escolha do idioma do currículo
  | 'template'         // Etapa 6: Escolha do modelo de design
  | 'generation_mode'  // Etapa 7: Modo de otimização (rápido ou profundo)
  | 'email_delivery';  // Etapa 8: E-mail para entrega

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
```

---

## 5. Layout do Header (Aragon-style)

O header é fixo (`fixed top-0 left-0 right-0 z-50 h-16`) e contém **3 elementos** com `justify-between`:

1. **Logo** (esquerda) — Mobile: variante `applin`, Desktop: variante `curriculos`
2. **Barra de Progresso** (centro, absolutamente posicionada) — Pill espessa `h-3` com gradiente
3. **Botão X** (direita) — Sem borda, sem fundo, apenas ícone `X`

```tsx
{/* Progress Bar */}
<div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
  <div className="w-[140px] xs:w-[180px] sm:w-[40%] md:w-[50%] lg:w-[55%] max-w-[500px]
                  bg-zinc-200 dark:bg-zinc-800 h-3 rounded-full overflow-hidden">
    <div
      className="bg-gradient-to-r from-orange-500 via-brand to-yellow-400 h-full transition-all duration-300 rounded-full"
      style={{ width: `${((STEPS_ORDER.indexOf(step) + 1) / STEPS_ORDER.length) * 100}%` }}
    />
  </div>
</div>
```

**Regra:** Progressão sempre calculada dinamicamente — nunca hardcode percentuais.

---

## 6. Footer Fixo (Sticky Bottom CTA)

```tsx
<div className="fixed bottom-0 left-0 right-0 z-40 bg-background/85 backdrop-blur-md border-t border-border/40 py-4 ...">
  {/* Linha brilho brand no topo do container */}
  <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-brand/35 to-transparent" />
</div>
```

Label do CTA conforme contexto:
- `isGenerating` → "Otimizando..." + spinner `Loader2`
- `exitModalOpen` → "Ver meu currículo otimizado"
- `step === 'email_delivery'` → "Analisar meu currículo"
- demais → "Continuar"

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
