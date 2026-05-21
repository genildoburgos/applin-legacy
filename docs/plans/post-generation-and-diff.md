# Plano de Implementação - Fluxo Premium de Sucesso e Revisão (Diff)

Este plano detalha a implementação do modal de sucesso pós-geração e o sistema de visualização de alterações (Diff) no editor, conforme o objetivo de aumentar a percepção de valor e confiança no SaaS.

## 1. PostGenerationSuccessModal

**Objetivo:** Criar o momento "WOW" após a geração, entregando os dados de inteligência antes da edição.

### Componente: `PostGenerationSuccessModal.tsx`
- **Local:** `apps/front/src/components/app/PostGenerationSuccessModal.tsx`
- **Conteúdo:**
    - Cabeçalho com ícone de sucesso e título "Currículo Otimizado!".
    - Score ATS (reutilizando `ScoreRing`).
    - Resumo de impacto (ex: "+12 melhorias", "+8 keywords").
    - Botão Primário: "Revisar alterações" (Fecha modal e foca no Editor).
    - Botão Secundário: "Ver análise completa" (Leva para a aba de Análise).
    - Ícone de Download Rápido.

### Alterações de Fluxo:
- `useResumeGeneration.ts`: Mudar o redirecionamento final para `/app/resumes/${resumeId}?generated=1`.
- `ResumeDetailPage.tsx`: Detectar `generated=1`, abrir o modal automaticamente e limpar a URL.

---

## 2. Visualizador de Diff (Prioridade 2)

**Objetivo:** Mostrar de forma transparente o que a IA alterou em relação ao perfil base do usuário.

### Estratégia Técnica:
1.  **Dados de Comparação:** O `EditResumePanel` receberá um prop opcional `baseProfileData`.
2.  **Lógica de Diff:** Utilizaremos uma biblioteca leve (ex: `diff` ou lógica manual simples para palavras/linhas) para comparar os campos de texto.
3.  **UI de Revisão:**
    - Nos campos de texto (Resumo, Descrição de Experiência), adicionaremos um botão sutil "Ver alterações da IA".
    - Ao ativar, o campo exibirá um bloco de texto com marcações vermelhas (removido) e verdes (adicionado).

### Alterações nos Componentes:
- `ResumeDetailPage.tsx`: Buscar o `CandidateProfile` se disponível para obter o `masterData` (base).
- `EditResumePanel.tsx`: Repassar `baseProfileData` para as abas.
- `SummaryTab.tsx`, `ExperienceTab.tsx`, etc.: Implementar o componente `DiffViewer` nos campos relevantes.

---

## 3. Próximos Passos

1. Criar o `PostGenerationSuccessModal`.
2. Ajustar o redirecionamento no hook de geração.
3. Implementar a lógica de busca do Perfil Base no detalhe do currículo.
4. Criar o componente `DiffViewer` e integrá-lo ao editor.
