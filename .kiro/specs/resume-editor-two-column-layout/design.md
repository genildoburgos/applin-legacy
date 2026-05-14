# Design Document: Resume Editor Two-Column Layout

## Introduction

Este documento descreve a arquitetura e o design da refatoração do layout da tela de edição de currículo (`/app/resumes/[id]`). O objetivo é substituir o layout atual (PreviewActionBar de largura total + grid) por um layout de duas colunas com toolbar compacta integrada na coluna do editor e preview sticky na coluna direita. Adicionalmente, o botão "Baixar PDF" deve estar sempre visível independentemente da posição de scroll — via toolbar sticky em desktop e botão fixo na parte inferior em mobile.

## Architecture Overview

A refatoração modifica o componente `ReviewModeState` para eliminar o `PreviewActionBar` como elemento de largura total e reorganizar o layout em duas colunas com proporção 40/60. As ações da barra são consolidadas em um novo componente `CompactToolbar` posicionado no topo da coluna do editor. Um novo componente `MobileFixedDownloadButton` garante acesso permanente ao download em viewports móveis.

```
┌─────────────────────────────────────────────────────────┐
│ ReviewModeState (container max-w, padding)              │
│ ┌──────────────────────┬──────────────────────────────┐ │
│ │ Editor Column (40%)  │ Preview Column (60%)         │ │
│ │ ┌──────────────────┐ │ ┌──────────────────────────┐ │ │
│ │ │ CompactToolbar   │ │ │                          │ │ │
│ │ │ (sticky top,     │ │ │  ResumePreviewCanvas     │ │ │
│ │ │  always visible) │ │ │  (sticky on desktop)     │ │ │
│ │ └──────────────────┘ │ │                          │ │ │
│ │ ┌──────────────────┐ │ │                          │ │ │
│ │ │ EditResumePanel  │ │ │                          │ │ │
│ │ │ (scrollable)     │ │ │                          │ │ │
│ │ └──────────────────┘ │ └──────────────────────────┘ │ │
│ └──────────────────────┴──────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Mobile Layout (< lg breakpoint)

```
┌─────────────────────────────┐
│ ReviewModeState             │
│ ┌─────────────────────────┐ │
│ │ CompactToolbar          │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ EditResumePanel         │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ ResumePreviewCanvas     │ │
│ │ (normal scroll)         │ │
│ └─────────────────────────┘ │
│                             │
│ ┌─────────────────────────┐ │
│ │ Fixed "Baixar PDF" btn  │ │  ← position: fixed, bottom
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

## Components

### 1. ReviewModeState (Modified)

**Path:** `src/components/app/ReviewModeState.tsx`

O componente principal é refatorado para:
- Remover a renderização do `PreviewActionBar` como elemento de largura total
- Usar um grid de duas colunas com proporção `2fr 3fr` (≈40/60) no breakpoint `lg`
- Empilhar verticalmente em viewports menores que `lg` (1024px)
- Renderizar o `MobileFixedDownloadButton` apenas em viewports móveis

```typescript
// ReviewModeState.tsx - New structure
export default function ReviewModeState({ ...props }: ReviewModeStateProps) {
  // ... existing hooks and effects

  return (
    <div className="mx-auto max-w-[1700px] px-3 py-3 sm:px-4 md:px-5 lg:px-6">
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_3fr]">
        {/* Editor Column */}
        <div id="resume-editor-form" className="min-w-0">
          <div className="sticky top-0 z-20 lg:relative lg:z-auto">
            <CompactToolbar
              selectedTemplate={selectedTemplate}
              onTemplateChange={onTemplateChange}
              onTemplateAttempt={onTemplateAttempt}
              onDownloadPdf={onDownloadPdf}
              onCopyLink={onCopyLink}
              isExporting={isExporting}
              isCopyingLink={isCopyingLink}
              isSaving={isSaving}
              hasUnsavedEdits={hasUnsavedEdits}
              lastSavedAt={lastSavedAt}
              onBackToList={onBackToList}
              onViewAnalysis={onViewAnalysis}
            />
          </div>
          <div className="mt-3">
            <EditResumePanel
              initialData={previewData || {}}
              onSave={onApplyEdits}
            />
          </div>
        </div>

        {/* Preview Column */}
        <div className="min-w-0 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
          <div className="rounded-xl border border-border bg-white/[0.01] p-1.5 sm:p-2">
            <ResumePreviewCanvas
              resumeId={resumeId}
              resumeData={previewData}
              selectedTemplate={selectedTemplate}
            />
          </div>
        </div>
      </section>

      {/* Mobile fixed download button - only visible below lg breakpoint */}
      <MobileFixedDownloadButton
        onDownloadPdf={onDownloadPdf}
        isExporting={isExporting}
      />
    </div>
  );
}
```

**Sticky Toolbar Strategy (Desktop):**

Na coluna do editor em desktop, o `CompactToolbar` é envolvido por um wrapper com `sticky top-0 z-20`. Como a página inteira rola (não há overflow container separado na coluna do editor), o sticky posiciona a toolbar no topo da viewport enquanto o conteúdo do `EditResumePanel` rola por baixo. Em desktop (`lg:`), o wrapper usa `lg:relative lg:z-auto` pois a coluna do editor inteira já está dentro do grid e o sticky do preview column cuida do posicionamento — porém, para garantir que o botão "Baixar PDF" esteja sempre visível em desktop, a abordagem correta é manter o sticky no wrapper da toolbar em ambos os breakpoints.

**Revisão da estratégia sticky em desktop:**

O editor column em desktop pode ter conteúdo longo (formulário com muitas tabs). Para que o `CompactToolbar` permaneça visível enquanto o usuário rola o formulário, o wrapper deve ser `sticky top-0 z-20` em todos os breakpoints. O `z-20` garante que a toolbar fique acima do conteúdo do formulário.

```typescript
// Wrapper da CompactToolbar - sticky em TODOS os breakpoints
<div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm pb-3">
  <CompactToolbar ... />
</div>
```

### 2. CompactToolbar (New Component)

**Path:** `src/components/curriculos/CompactToolbar.tsx`

Novo componente que consolida todas as ações do antigo `PreviewActionBar` em um formato compacto adequado para a coluna do editor. O componente em si não gerencia seu posicionamento sticky — isso é responsabilidade do wrapper no `ReviewModeState`.

```typescript
interface CompactToolbarProps {
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  onDownloadPdf: () => void;
  onCopyLink: () => void;
  isExporting: boolean;
  isCopyingLink: boolean;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  lastSavedAt?: string | null;
  onBackToList: () => void;
  onViewAnalysis?: () => void;
}

export default function CompactToolbar({
  selectedTemplate,
  onTemplateChange,
  onTemplateAttempt,
  onDownloadPdf,
  onCopyLink,
  isExporting,
  isCopyingLink,
  isSaving,
  hasUnsavedEdits,
  lastSavedAt,
  onBackToList,
  onViewAnalysis,
}: CompactToolbarProps) {
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);

  const safeSelectedTemplate = ALL_TEMPLATES.includes(
    selectedTemplate as (typeof ALL_TEMPLATES)[number]
  )
    ? selectedTemplate
    : 'harvard';

  useEffect(() => {
    if (selectedTemplate !== safeSelectedTemplate) {
      onTemplateChange(safeSelectedTemplate);
    }
  }, [onTemplateChange, safeSelectedTemplate, selectedTemplate]);

  const formattedLastSaved = lastSavedAt
    ? new Intl.DateTimeFormat('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(lastSavedAt))
    : null;

  const handleTemplateSelect = async (template: string) => {
    if (onTemplateAttempt) {
      const isAllowed = await onTemplateAttempt(template);
      if (!isAllowed) return;
    }
    onTemplateChange(template);
  };

  return (
    <>
      <div className="flex flex-col gap-2 rounded-xl border border-border/70 bg-surface/30 p-2.5">
        {/* Top row: Back + Template + Analysis */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setFsmState('RESUME_LIST');
              onBackToList();
            }}
            className="h-7 rounded-md px-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5 opacity-60" />
            Voltar
          </Button>

          <button
            type="button"
            onClick={() => setTemplatePickerOpen(true)}
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-brand"
          >
            Trocar Template
          </button>

          {onViewAnalysis && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onViewAnalysis}
              className="h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:text-brand"
            >
              Ver análise
            </Button>
          )}
        </div>

        {/* Bottom row: Save status + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium" aria-live="polite">
            {isSaving ? (
              <span className="flex items-center gap-1.5 text-brand">
                <RotateCw className="h-3 w-3 animate-spin" />
                Salvando
              </span>
            ) : hasUnsavedEdits ? (
              <span className="text-muted-foreground/40">Alterações pendentes</span>
            ) : (
              <span className="text-emerald-500/80">
                {formattedLastSaved ? `Salvo às ${formattedLastSaved}` : 'Tudo salvo'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={onCopyLink}
              disabled={isCopyingLink || isExporting}
              className="h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              {isCopyingLink ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Link2 className="mr-1.5 h-3.5 w-3.5" />
              )}
              Copiar link
            </Button>

            <Button
              variant="brand"
              size="sm"
              onClick={onDownloadPdf}
              disabled={isExporting}
              className="h-7 rounded-md px-3 text-xs font-bold shadow-sm shadow-brand/20"
            >
              {isExporting ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="mr-1.5 h-3.5 w-3.5" />
              )}
              Baixar PDF
            </Button>
          </div>
        </div>
      </div>

      <TemplatePickerModal
        open={templatePickerOpen}
        onOpenChange={setTemplatePickerOpen}
        selectedTemplate={safeSelectedTemplate}
        onSelect={(template) => void handleTemplateSelect(template)}
      />
    </>
  );
}
```

### 3. MobileFixedDownloadButton (New Component)

**Path:** `src/components/curriculos/MobileFixedDownloadButton.tsx`

Novo componente que renderiza um botão "Baixar PDF" fixo na parte inferior da tela em viewports móveis (< lg). O componente é ocultado em desktop via classe `lg:hidden`.

```typescript
interface MobileFixedDownloadButtonProps {
  onDownloadPdf: () => void;
  isExporting: boolean;
}

export default function MobileFixedDownloadButton({
  onDownloadPdf,
  isExporting,
}: MobileFixedDownloadButtonProps) {
  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 lg:hidden">
      <Button
        variant="brand"
        size="default"
        onClick={onDownloadPdf}
        disabled={isExporting}
        className="w-full rounded-xl py-3 text-sm font-bold shadow-lg shadow-brand/25"
      >
        {isExporting ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Download className="mr-2 h-4 w-4" />
        )}
        Baixar PDF
      </Button>
    </div>
  );
}
```

**Design decisions:**
- `fixed bottom-4 left-4 right-4`: Posiciona o botão na parte inferior com margem de 16px em todos os lados
- `z-50`: Z-index alto (50) para garantir que o botão nunca seja sobreposto por outros elementos
- `lg:hidden`: Oculta o componente em desktop, onde a toolbar sticky já garante visibilidade do botão
- `w-full`: Botão ocupa toda a largura disponível para fácil toque em mobile
- `shadow-lg`: Sombra pronunciada para separar visualmente do conteúdo abaixo

### 4. PreviewActionBar (Deprecated)

O componente `PreviewActionBar` não será mais utilizado pelo `ReviewModeState`. Pode ser removido ou mantido para uso em outros contextos, mas não faz parte do novo layout.

## Interfaces

### CompactToolbarProps

```typescript
interface CompactToolbarProps {
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  onDownloadPdf: () => void;
  onCopyLink: () => void;
  isExporting: boolean;
  isCopyingLink: boolean;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  lastSavedAt?: string | null;
  onBackToList: () => void;
  onViewAnalysis?: () => void;
}
```

### MobileFixedDownloadButtonProps

```typescript
interface MobileFixedDownloadButtonProps {
  onDownloadPdf: () => void;
  isExporting: boolean;
}
```

### ReviewModeStateProps (Unchanged)

A interface de props do `ReviewModeState` permanece inalterada. Todas as props existentes continuam sendo passadas e utilizadas — apenas a organização interna do componente muda.

## Data Flow

O fluxo de dados permanece idêntico ao atual:

1. **Page** (`/app/resumes/[id]/page.tsx`) → passa props para `ReviewModeState`
2. **ReviewModeState** → distribui props entre `CompactToolbar`, `EditResumePanel`, e `MobileFixedDownloadButton`
3. **CompactToolbar** → recebe callbacks de ação (download, copy, back, template, analysis)
4. **MobileFixedDownloadButton** → recebe `onDownloadPdf` e `isExporting` (subset mínimo de props)
5. **EditResumePanel** → recebe `initialData` e `onSave` callback
6. **ResumePreviewCanvas** → recebe `resumeId`, `resumeData`, `selectedTemplate`

Nenhuma mudança no fluxo de dados ou state management é necessária.

## Styling Strategy

### Tailwind CSS Classes

| Elemento | Classes Desktop (≥ lg) | Classes Mobile (< lg) |
|----------|----------------------|---------------------|
| Grid container | `lg:grid-cols-[2fr_3fr]` | `grid-cols-1` |
| Editor column | `min-w-0` | Same |
| Toolbar wrapper | `sticky top-0 z-20 bg-background/95 backdrop-blur-sm pb-3` | Same (sticky em ambos) |
| Preview column | `lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto` | `min-w-0` (normal flow) |
| CompactToolbar | Compact layout with wrapping | Same (flex-wrap handles it) |
| MobileFixedDownloadButton | `lg:hidden` (oculto) | `fixed bottom-4 left-4 right-4 z-50` |

### Breakpoint

- **Desktop**: `lg` (≥ 1024px) — duas colunas lado a lado, toolbar sticky no topo
- **Mobile/Tablet**: < 1024px — coluna única empilhada, botão fixo no bottom

### Column Proportions

- `2fr` para editor (≈40%)
- `3fr` para preview (≈60%)

### Z-Index Strategy

| Elemento | Z-Index | Justificativa |
|----------|---------|---------------|
| CompactToolbar wrapper | `z-20` | Acima do conteúdo do formulário durante scroll |
| MobileFixedDownloadButton | `z-50` | Acima de todos os outros elementos da página |
| Conteúdo normal | `z-auto` | Fluxo padrão |

O `z-50` do botão fixo mobile garante que nenhum outro elemento (modais excluídos, que usam z-index > 50 via Radix/shadcn) sobreponha o botão de download.

## Error Handling

Nenhuma mudança no tratamento de erros. Os componentes filhos (`ResumePreviewCanvas`, `EditResumePanel`) mantêm seus próprios estados de erro. O `CompactToolbar` herda o comportamento de disabled states do antigo `PreviewActionBar` (botões desabilitados durante export/copy). O `MobileFixedDownloadButton` desabilita o botão durante exportação via prop `isExporting`.

## Accessibility

- O `CompactToolbar` mantém `aria-live="polite"` no indicador de status de salvamento
- Todos os botões mantêm labels descritivos via texto visível
- A ordem do DOM (editor → preview → mobile button) corresponde à ordem de leitura lógica
- O `id="resume-editor-form"` é mantido no container da coluna do editor para scroll programático
- O `MobileFixedDownloadButton` usa `w-full` para área de toque adequada em dispositivos móveis
- O backdrop-blur no wrapper sticky da toolbar garante legibilidade do conteúdo que rola por baixo

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Save status indicator correctness

*For any* combination of save state inputs (isSaving=true/false, hasUnsavedEdits=true/false, lastSavedAt=string|null), the CompactToolbar SHALL display exactly one of the three mutually exclusive status indicators: "Salvando" (when isSaving is true), "Alterações pendentes" (when hasUnsavedEdits is true and isSaving is false), or a "Salvo" message (when both are false).

**Validates: Requirements 3.5**

### Property 2: All toolbar actions are always present and invocable

*For any* valid set of CompactToolbarProps, the rendered CompactToolbar SHALL contain clickable elements for all required actions (Voltar, Trocar Template, Copiar link, Baixar PDF), and each action element SHALL invoke its corresponding callback when activated.

**Validates: Requirements 3.2, 3.3, 3.6, 3.7**

### Property 3: Template selection respects paywall guard

*For any* template selection attempt, if onTemplateAttempt returns false, the onTemplateChange callback SHALL NOT be invoked, preserving the current template selection unchanged.

**Validates: Requirements 6.4**

### Property 4: Mobile fixed download button visibility and functionality

*For any* viewport width below Breakpoint_Desktop, the MobileFixedDownloadButton SHALL be rendered with fixed positioning (bottom of screen, z-50) and SHALL invoke onDownloadPdf when clicked. For any viewport width at or above Breakpoint_Desktop, the MobileFixedDownloadButton SHALL be hidden (lg:hidden).

**Validates: Requirements 7.3, 7.5**

### Property 5: Download button is never occluded

*For any* scroll position within the editor page, at least one "Baixar PDF" button SHALL be visible and interactive — either via the sticky CompactToolbar (desktop) or the fixed MobileFixedDownloadButton (mobile). No other page element SHALL have a z-index that overlaps and hides the download button.

**Validates: Requirements 7.1, 7.2, 7.4**
