# Plano de Melhorias - Meus Currículos (`/app?state=RESUME_LIST`)

## Escopo analisado
- `src/components/app/ResumeListState.tsx`
- `src/components/app/EmptyState.tsx`
- `src/components/app/ErrorState.tsx`
- Integração com `src/app/app/page.tsx` (estado `RESUME_LIST` e `RESUME_PREVIEW`)

## Objetivo
Melhorar a experiência da página "Meus currículos" com foco em:
- Encontrar e abrir currículos com menos esforço.
- Reduzir risco de ações destrutivas acidentais.
- Melhorar legibilidade dos cards e estados.
- Elevar acessibilidade e feedback de operação.

---

## Diagnóstico atual (UX e Design)

### Pontos fortes
- Lista visual clara em cards.
- Busca já disponível.
- Ações principais presentes (abrir, excluir e baixar PDF quando pronto).
- Estado vazio dedicado (`EmptyState`).

### Principais gaps
1. Descoberta de ações secundárias baixa
- Botões de baixar/excluir aparecem só em hover.
- Em touch/mobile isso reduz descobribilidade.

2. Exclusão com confirmação fraca
- Uso de `confirm()` nativo, sem contexto do item e sem prevenção extra.

3. Busca pouco orientada
- Campo de busca sem filtros por status, idioma ou data.
- Sem ordenação explícita (mais recente, título, status).

4. Feedback de carregamento e erro limitado
- Loader é apenas skeleton genérico, sem feedback de volume/resultados.
- Em erro de listagem, fluxo não mostra estado dedicado com recuperação local da lista.

5. Hierarquia visual pode melhorar
- Informações relevantes (status, data, idioma) competem visualmente.
- Título/descrição em alguns casos ficam vagos (fallbacks genéricos).

6. Acessibilidade
- Cartão inteiro clicável sem affordance clara para teclado em todos os elementos.
- Ausência de feedback ARIA para ações assíncronas (baixar/excluir/listar).

---

## Plano de melhorias (priorizado)

## Fase 1 - Ganhos rápidos (alto impacto)

### 1. Tornar ações sempre acessíveis
- Mostrar ações de card de forma persistente (não apenas hover), ao menos em breakpoint mobile.
- Alternativa recomendada: menu de ações (`...`) com `Abrir`, `Baixar`, `Excluir`.

### 2. Melhorar exclusão com confirmação contextual
- Substituir `confirm()` por modal de confirmação.
- Exibir nome/título do currículo e impacto da ação.
- Botões claros: `Cancelar` e `Excluir currículo`.

### 3. Busca + ordenação básica
Adicionar controles:
- Ordenar por: `Mais recente` (default), `Mais antigo`, `Título`.
- Filtro de status: `Todos`, `Pronto`, `Exportado`, `Rascunho`.

### 4. Feedback não bloqueante de ações
- Substituir `alert()` por toasts padronizados (`sucesso`, `erro`, `info`).
- Exibir progresso local em ações por card (ex.: ícone de loading no botão de download/exclusão).

---

## Fase 2 - Organização da informação

### 5. Melhorar densidade e hierarquia dos cards
- Linha superior: status + idioma + ações.
- Corpo: título prioritário, subtítulo (vaga/empresa), resumo curto.
- Rodapé: "Atualizado há..." + CTA primário (`Abrir preview`).

### 6. Estados vazios mais úteis
- `EmptyState` com atalhos orientados:
  - `Criar novo currículo`
  - `Ver como funciona`
- No caso de busca sem resultado, sugerir limpeza rápida do filtro.

### 7. Estado de erro da lista dedicado
- Componente de erro específico para falha em `listResumes()`.
- CTA: `Tentar novamente` e fallback `Voltar para início do app`.

---

## Fase 3 - Usabilidade avançada

### 8. Seleção múltipla e ações em lote (opcional)
- Selecionar vários currículos para excluir/exportar.
- Útil para power users com alto volume.

### 9. Persistência de preferências de visualização
- Salvar ordenação/filtros do usuário em storage local.
- Reduz esforço repetitivo em sessões futuras.

### 10. Telemetria de uso da lista
- Eventos: `list_loaded`, `resume_opened`, `resume_deleted`, `pdf_downloaded`, `search_used`.
- Permite priorizar melhorias com dados reais.

---

## Backlog técnico recomendado
1. Extrair `ResumeCard` para componente reutilizável com variantes (`ready`, `draft`, `exported`).
2. Criar `ResumeListToolbar` (busca, filtros, ordenação).
3. Introduzir `useResumeListController` para estado assíncrono (listagem, loading, erro, ações por item).
4. Adotar padrão de `toast` único para feedback global.

---

## Métricas para validar melhora
- Tempo médio para abrir um currículo da lista.
- Taxa de uso da busca/filtros.
- Taxa de erro em download/exclusão.
- Taxa de exclusão acidental (proxy: cancelamento de exclusão no modal).
- Conversão `RESUME_LIST -> RESUME_PREVIEW`.

---

## Plano de execução sugerido (2 sprints)

### Sprint 1
1. Toolbar de busca + filtros + ordenação.
2. Modal de confirmação para exclusão.
3. Toasters para sucesso/erro de ações.
4. Ajuste de ações visíveis em mobile.

### Sprint 2
1. Refino de card (`ResumeCard`) e hierarquia visual.
2. Estado de erro dedicado da lista.
3. Persistência de preferências de visualização.
4. Instrumentação de eventos de uso.

---

## Critério de pronto (DoD)
- Usuário encontra e abre um currículo em poucos segundos.
- Exclusão é segura e com confirmação contextual.
- Busca e filtros reduzem claramente o esforço de navegação.
- Ações críticas têm feedback visual imediato e não bloqueante.
- Experiência consistente em desktop e mobile.
