# Plano de Refatoração de UI/UX

## Objetivo

Simplificar fluxos centrais da interface do SaaS (lista de currículos, header, editor, faturamento e configurações), reduzindo ruído visual e carga cognitiva, sem alterar regras de negócio de créditos, planos, geração de currículo ou exportação.

## Regras de execução

- executar uma alteração por vez;
- validar antes de avançar;
- não misturar refactors;
- preservar lógica de negócio;
- preservar responsividade;
- preservar acessibilidade;
- fazer commit separado por etapa.

## Etapas

### 1) Melhorar cards de currículos da tela inicial

#### Objetivo

Aprimorar interação e descoberta do clique para abrir currículo, com hover mais claro e discreto.

#### Arquivos afetados

- `apps/front/src/components/app/resume-list/ResumeCard.tsx`
- `apps/front/src/components/app/ResumeListState.tsx` (apenas se necessário para compatibilidade de props/ações)

#### Alterações

- tornar o card inteiro clicável para abrir o currículo;
- preservar ações secundárias (menu, baixar, editar, excluir) sem conflito de clique;
- ajustar hover/focus com feedback visual discreto e consistente;
- manter acessibilidade de teclado (`Enter`/`Space`) no container clicável.

#### Cuidados

- não quebrar menu de ações no canto do card;
- não remover dados exibidos (template, idioma, status, data);
- evitar dupla navegação por propagação de eventos.

#### Validação

- validação manual:
  - clicar em áreas diferentes do card deve abrir o currículo;
  - botão/menu continuam funcionais e independentes;
  - foco por teclado deve permitir abrir card.
- comandos:
  - `cd apps/front && npm run lint`

#### Commit sugerido

`refactor: improve resume card interaction`

### 2) Simplificar header

#### Objetivo

Remover excesso de elementos no header global, mantendo apenas navegação e contexto essencial.

#### Arquivos afetados

- `apps/front/src/components/layout/AppHeader.tsx`

#### Alterações

- reduzir itens/CTAs redundantes no header de dashboard;
- manter logo/navegação principal e ações essenciais;
- preservar versão foco do editor com conteúdo mínimo.

#### Cuidados

- manter acesso rápido à conta, logout e tema (ou alternativa equivalente simples);
- não afetar rotas nem estado de autenticação.

#### Validação

- validação manual:
  - header renderiza corretamente em `/app/resumes` e `/app/resumes/[id]`;
  - ações essenciais seguem funcionais.
- comandos:
  - `cd apps/front && npm run lint`

#### Commit sugerido

`refactor: simplify app header`

### 3) Simplificar tela de edição de currículo

#### Objetivo

Reduzir carga cognitiva no editor destacando o que importa: editar, salvar, visualizar e baixar.

#### Arquivos afetados

- `apps/front/src/components/app/ReviewModeState.tsx`
- `apps/front/src/components/curriculos/EditResumePanel.tsx`
- `apps/front/src/components/curriculos/PreviewActionBar.tsx`
- `apps/front/src/components/curriculos/ResumePreviewCanvas.tsx`

#### Alterações

- reduzir elementos decorativos/ruído visual não essenciais;
- simplificar hierarquia visual do painel de edição e barra de ações;
- manter fluxo atual de edição + preview + exportação.

#### Cuidados

- não alterar o contrato de autosave, exportação e troca de template;
- preservar usabilidade em desktop e mobile;
- manter contraste e foco visível.

#### Validação

- validação manual:
  - edição e salvamento continuam funcionando;
  - preview carrega e atualiza;
  - exportação segue acessível.
- comandos:
  - `cd apps/front && npm run lint`

#### Commit sugerido

`refactor: reduce resume editor cognitive load`

### 4) Remover ATS Score da tela de edição

#### Objetivo

Retirar o indicador de ATS apenas da interface do editor, preservando dados/lógica compartilhada.

#### Arquivos afetados

- `apps/front/src/components/app/ReviewModeState.tsx`

#### Alterações

- remover bloco visual de ATS do editor;
- manter `previewData.atsScore` intacto para uso em outros fluxos.

#### Cuidados

- não remover campos de dados do store/serviço;
- não alterar listagem, geração ou exportação.

#### Validação

- validação manual:
  - editor abre sem exibir score ATS;
  - nenhuma funcionalidade regressa.
- comandos:
  - `cd apps/front && npm run lint`

#### Commit sugerido

`refactor: remove ats score from resume editor`

### 5) Corrigir template HTML minimalista

#### Objetivo

Melhorar espaçamentos laterais do template minimalista para evitar conteúdo colado nas bordas em preview e PDF.

#### Arquivos afetados

- `apps/api/src/infrastructure/renderer/template-engine/templates/minimalist.template.html`

#### Alterações

- ajustar margens/paddings laterais de forma segura;
- manter consistência entre preview e exportação PDF;
- preservar tipografia e estrutura já existente.

#### Cuidados

- não quebrar layout em múltiplas páginas;
- não alterar sem necessidade outros templates.

#### Validação

- validação manual:
  - abrir editor com template Minimalist e verificar respiração lateral;
  - validar exportação PDF desse template.
- comandos:
  - `cd apps/api && npm run lint`

#### Commit sugerido

`fix: improve minimalist template spacing`

### 6) Simplificar Faturas e Créditos

#### Objetivo

Focar a seção em planos/pacotes, removendo o bloco lateral de saldo atual sem alterar regras de cobrança.

#### Arquivos afetados

- `apps/front/src/components/billing/BillingCreditsSection.tsx`
- `apps/front/src/components/app/SettingsState.tsx` (apenas ajustes de composição, se necessário)

#### Alterações

- remover card/bloco de “Saldo atual” da área de faturamento;
- manter pacotes de recarga e histórico de compras;
- preservar integrações de checkout e dados de ofertas.

#### Cuidados

- não alterar regras de créditos/TTL;
- manter eventos e callbacks de compra.

#### Validação

- validação manual:
  - seção de billing exibe pacotes e histórico normalmente;
  - compra continua iniciando checkout.
- comandos:
  - `cd apps/front && npm run lint`

#### Commit sugerido

`refactor: simplify billing plans view`

### 7) Refatorar tela de Configurações

#### Objetivo

Remover navegação lateral e organizar seções em blocos expansíveis (estilo acordeão) para leitura mais limpa.

#### Arquivos afetados

- `apps/front/src/components/app/SettingsState.tsx`

#### Alterações

- remover sidebar de navegação;
- agrupar Perfil, Segurança, Aparência, Conta e Faturamento em accordions;
- manter botão de compra e ancoragem por `tab` de query quando aplicável.

#### Cuidados

- preservar formulários, validações e handlers existentes;
- manter compatibilidade com links que usam `?tab=billing`.

#### Validação

- validação manual:
  - expandir/retrair seções e editar dados com sucesso;
  - fluxo `?tab=billing` abre/posiciona corretamente a seção.
- comandos:
  - `cd apps/front && npm run lint`

#### Commit sugerido

`refactor: simplify settings sections`

### 8) Revisão final de consistência

#### Objetivo

Validar coerência visual e funcional após todas as etapas, sem adicionar novos refactors.

#### Arquivos afetados

- sem novos arquivos obrigatórios; apenas ajustes pontuais de consistência caso necessário.

#### Alterações

- revisão de espaçamentos, tipografia e padrões de interação;
- pequenos ajustes finais de consistência visual/semântica.

#### Cuidados

- evitar escopo extra;
- não reabrir mudanças estruturais já concluídas.

#### Validação

- validação manual:
  - revisar fluxos principais (`/app/resumes`, `/app/resumes/[id]`, `/app/account`);
  - checar responsividade básica desktop/mobile.
- comandos:
  - `cd apps/front && npm run lint`
  - `cd apps/api && npm run lint`

#### Commit sugerido

`chore: review ui consistency after refactor`
