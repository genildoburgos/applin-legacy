# Plano de Melhorias - Geração de Currículo (`/app`)

## Escopo analisado
- `src/app/app/page.tsx`
- `src/components/app/NewGenerationState.tsx`
- `src/components/app/GeneratingState.tsx`
- `src/components/app/ReviewModeState.tsx`
- `src/components/curriculos/GuidedHeroForm.tsx`
- `src/components/curriculos/PreviewActionBar.tsx`
- `src/components/curriculos/ResumePreviewCanvas.tsx`

## Objetivo
Melhorar a experiência da área de geração de currículo com foco em:
- Clareza de fluxo (o usuário sempre sabe onde está e o que falta).
- Redução de fricção (menos ambiguidades e erros evitáveis).
- Feedback contínuo (estado de processamento, salvamento e exportação claros).
- Consistência visual e de interação entre os estados da jornada.

---

## Diagnóstico atual (UX e Design)

### Pontos fortes
- Fluxo por estados (`fsmState`) bem definido.
- Separação de componentes por etapa (novo, gerando, revisão, lista).
- Autosave de edição já implementado.
- Preview com render assíncrono e fallback de erro.

### Principais gaps
1. Falta de progressão explícita no fluxo
- O usuário passa por etapas, mas não vê uma barra de progresso/stepper persistente.
- Em cenários de retorno/autohidratação, há risco de confusão sobre "em que etapa estou".

2. Feedback incompleto de validação no formulário
- Regras de validação existem (`canSubmit`), mas não são explicitadas por campo.
- Ausência de contadores/recomendações (ex.: mínimo ideal de caracteres da vaga e texto).

3. Interações potencialmente ambíguas no `GuidedHeroForm`
- Step 1 exibe estrutura de modo (`link/text`) mas opera fixo em `text`.
- Alternância `arquivo/texto` no step 2 não informa impacto (ex.: limpar arquivo prévio).

4. Estado "gerando" sem previsão e sem granularidade percebida
- `GeneratingState` é visualmente forte, mas não comunica milestones concretos.
- Não há noção de tempo estimado, nem mensagens de recuperação por demora.

5. Ações críticas com pouca prevenção de erro
- Exportação e edição coexistem, mas não há bloqueio explícito para ações conflitantes.
- Retry de preview usa `window.location.reload()`, o que é disruptivo para UX.

6. Acessibilidade e consistência de microcopy
- Uso pesado de uppercase/itálico em contextos informativos pode prejudicar legibilidade.
- Falta de `aria-live` para feedback de salvamento/geração/erro.

---

## Plano de melhorias (priorizado)

## Fase 1 - Ganhos rápidos (alto impacto, baixo risco)

### 1. Stepper persistente da jornada
Implementar componente de progresso no topo da área:
- Etapas: `Vaga e Base` -> `Processando` -> `Revisão` -> `Exportação`.
- Destaque visual da etapa atual via `fsmState`.
- Mantém contexto em refresh/hidratação.

### 2. Validação guiada no `GuidedHeroForm`
Adicionar feedback inline por campo:
- Mensagem de erro abaixo da vaga quando vazio/curto.
- Mensagem para currículo sem arquivo/texto suficiente.
- Contador de caracteres com status (mínimo recomendado).
- `disabled` com razão visível (não apenas botão desabilitado).

### 3. Melhorar mensagens e estados de CTA
- Botão principal com texto por etapa: `Validar dados`, `Gerando currículo`, `Abrir revisão`.
- Exibir "último salvamento" no `PreviewActionBar` (você já tem `lastSavedAt` no estado do `AppPage`; hoje não está sendo exibido).

### 4. Retry do preview sem recarregar página
No `ResumePreviewCanvas`:
- Trocar `window.location.reload()` por `retryPreview()` local (reexecuta request).
- Preservar contexto de edição e scroll.

---

## Fase 2 - Estrutura de experiência (médio esforço)

### 5. Estado de geração com timeline real
No `GeneratingState` + `ProcessLogAnimation`:
- Exibir milestones textuais: `Validando créditos`, `Lendo currículo`, `Adaptando para vaga`, `Renderizando preview`.
- Fallback para demora: após X segundos, mostrar "isso pode levar até N segundos".
- CTA secundário: `Voltar para meus currículos` (não destrutivo).

### 6. Revisão com foco em tarefa
No `ReviewModeState`:
- Em modo geração, separar claramente:
  - Bloco "Ajustar geração" (entrada)
  - Bloco "Editar dados finais" (saída)
- Em modo preview de currículo existente (`RESUME_PREVIEW`), manter apenas ações de revisão/exportação (já iniciado, consolidar visualmente com título contextual).

### 7. Sistema de notificações não bloqueantes
Substituir `alert()`/mensagens genéricas por toasts padronizados:
- sucesso (`salvo`, `pdf pronto`)
- atenção (`créditos insuficientes`)
- erro (`falha ao gerar`, `falha ao baixar`)

---

## Fase 3 - Refinamento de usabilidade e acessibilidade

### 8. Acessibilidade (A11y)
- Adicionar `aria-live="polite"` para status de salvamento, geração e preview.
- Garantir foco visível em controles chave (`arquivo/texto`, `template`, `editar`, `exportar`).
- Revisar contraste de textos em `muted` e badges.

### 9. Microcopy orientada à ação
Padronizar linguagem para reduzir ambiguidade:
- "Cole a descrição completa da vaga" (com exemplo curto).
- "Envie PDF/DOCX ou cole texto bruto do currículo".
- "Você poderá revisar e editar antes de exportar".

### 10. Responsividade operacional (mobile-first do fluxo)
- Garantir ordem de conteúdo por prioridade em mobile:
  1) CTA principal
  2) campos obrigatórios
  3) dicas e métricas
- Evitar blocos de texto longos antes da ação principal.

---

## Backlog técnico recomendado
1. Introduzir `useGenerationFlowController` para tirar regra de orquestração do `page.tsx`.
2. Extrair máquina de estado visual (mapa de estado -> título, subtítulo, CTA, hints).
3. Criar `FormFieldHint` reutilizável (erro, sucesso, dica) para inputs e textareas.
4. Instrumentar eventos de funil (view, submit, fail, success, export).

---

## Métricas para validar melhora
- Taxa de conclusão da geração (`submit -> review_mode`).
- Tempo médio até primeira prévia.
- Taxa de erro por etapa (upload, geração, preview, export).
- Taxa de abandono na tela `NEW_GENERATION`.
- Conversão `REVIEW_MODE -> EXPORT PDF`.

---

## Plano de execução sugerido (2 sprints)

### Sprint 1
1. Stepper persistente.
2. Validação guiada do formulário.
3. Retry local do preview.
4. Exibir "último salvamento" na action bar.

### Sprint 2
1. Timeline de geração com milestones.
2. Padronização de toasts + microcopy.
3. Ajustes de acessibilidade e contraste.
4. Instrumentação de métricas de funil.

---

## Critério de pronto (DoD)
- Fluxo de geração compreensível sem suporte externo.
- Usuário sabe sempre: etapa atual, próxima ação e status de processamento.
- Erros recuperáveis sem refresh completo de página.
- Interface consistente entre geração nova e revisão de currículo existente.
- Sem regressão de navegação entre `NEW_GENERATION`, `GENERATING`, `REVIEW_MODE` e `RESUME_LIST`.
