# Requirements Document

## Introduction

Refatoração da tela de edição de currículo (`/app/resumes/[id]`) para consolidar um layout de duas colunas sem barra de cabeçalho central. A coluna esquerda contém o editor de conteúdo com uma toolbar compacta de ações; a coluna direita exibe o preview do currículo de forma fixa (sticky). Em telas menores, o layout empilha verticalmente.

## Glossary

- **Editor_Layout**: O componente de layout principal da tela de edição de currículo, responsável por organizar as duas colunas e a responsividade.
- **Editor_Column**: A coluna esquerda do layout que contém a toolbar compacta e o painel de edição de conteúdo (EditResumePanel).
- **Preview_Column**: A coluna direita do layout que exibe o preview do currículo (ResumePreviewCanvas).
- **Compact_Toolbar**: Barra de ferramentas compacta posicionada no topo da Editor_Column, contendo os botões de ação anteriormente presentes na PreviewActionBar (Voltar, Trocar Template, Ver análise, status de salvamento, Copiar link, Baixar PDF).
- **PreviewActionBar**: Componente de barra de ações de largura total que será removido como elemento separado do layout.
- **Breakpoint_Desktop**: Largura de viewport a partir da qual o layout exibe duas colunas lado a lado (≥ 1024px / lg).
- **Breakpoint_Mobile**: Largura de viewport abaixo do Breakpoint_Desktop, onde o layout empilha verticalmente.
- **Fixed_Download_Button**: Elemento fixo (position: fixed) exibido em viewports móveis contendo o botão "Baixar PDF", garantindo que a ação de download esteja sempre acessível independentemente do scroll.

## Requirements

### Requirement 1: Remoção do cabeçalho central

**User Story:** Como usuário, quero que a tela de edição não tenha uma barra de cabeçalho de largura total, para que o espaço vertical seja maximizado para edição e preview.

#### Acceptance Criteria

1. THE Editor_Layout SHALL renderizar sem nenhum elemento de cabeçalho de largura total acima das duas colunas.
2. WHEN a tela de edição de currículo é carregada, THE Editor_Layout SHALL exibir diretamente as duas colunas sem barra separadora horizontal no topo.

### Requirement 2: Layout de duas colunas em desktop

**User Story:** Como usuário em desktop, quero ver o editor e o preview lado a lado, para que eu possa editar e visualizar simultaneamente.

#### Acceptance Criteria

1. WHILE o viewport possui largura igual ou superior ao Breakpoint_Desktop, THE Editor_Layout SHALL exibir a Editor_Column à esquerda e a Preview_Column à direita em um layout de duas colunas.
2. WHILE o viewport possui largura igual ou superior ao Breakpoint_Desktop, THE Editor_Column SHALL ocupar aproximadamente 40% da largura disponível.
3. WHILE o viewport possui largura igual ou superior ao Breakpoint_Desktop, THE Preview_Column SHALL ocupar aproximadamente 60% da largura disponível.

### Requirement 3: Toolbar compacta na coluna do editor

**User Story:** Como usuário, quero acessar todas as ações (voltar, trocar template, análise, copiar link, baixar PDF) diretamente no topo da coluna de edição, para que eu não precise de uma barra separada.

#### Acceptance Criteria

1. THE Compact_Toolbar SHALL ser posicionada no topo da Editor_Column, acima do painel de edição de conteúdo.
2. THE Compact_Toolbar SHALL conter o botão "Voltar" para retornar à lista de currículos.
3. THE Compact_Toolbar SHALL conter o botão "Trocar Template" para abrir o seletor de templates.
4. THE Compact_Toolbar SHALL conter o botão "Ver análise" para abrir o modal de análise do currículo.
5. THE Compact_Toolbar SHALL exibir o indicador de status de salvamento (salvando, alterações pendentes, ou salvo).
6. THE Compact_Toolbar SHALL conter o botão "Copiar link" para copiar o link público do currículo.
7. THE Compact_Toolbar SHALL conter o botão "Baixar PDF" para exportar o currículo em formato PDF.

### Requirement 4: Preview sticky na coluna direita

**User Story:** Como usuário, quero que o preview permaneça visível enquanto eu rolo o formulário de edição, para que eu possa ver as alterações em tempo real sem perder o preview de vista.

#### Acceptance Criteria

1. WHILE o viewport possui largura igual ou superior ao Breakpoint_Desktop, THE Preview_Column SHALL permanecer fixa na viewport (sticky) enquanto o usuário rola a Editor_Column.
2. WHILE o viewport possui largura igual ou superior ao Breakpoint_Desktop, THE Preview_Column SHALL alinhar-se ao topo da área visível com um offset adequado para não sobrepor outros elementos.
3. WHILE o viewport possui largura igual ou superior ao Breakpoint_Desktop, THE Preview_Column SHALL respeitar a altura máxima da viewport para evitar overflow vertical.

### Requirement 5: Layout responsivo em telas menores

**User Story:** Como usuário em dispositivo móvel ou tablet, quero que o editor e o preview sejam exibidos empilhados verticalmente, para que o conteúdo seja legível e utilizável em telas estreitas.

#### Acceptance Criteria

1. WHILE o viewport possui largura inferior ao Breakpoint_Desktop, THE Editor_Layout SHALL empilhar a Editor_Column acima da Preview_Column em uma única coluna vertical.
2. WHILE o viewport possui largura inferior ao Breakpoint_Desktop, THE Preview_Column SHALL comportar-se com scroll normal (não sticky).
3. WHILE o viewport possui largura inferior ao Breakpoint_Desktop, THE Compact_Toolbar SHALL permanecer funcional e acessível com todos os botões de ação.

### Requirement 7: Botão "Baixar PDF" sempre visível

**User Story:** Como usuário, quero que o botão "Baixar PDF" esteja sempre visível na tela independentemente da posição de scroll, para que eu possa baixar meu currículo a qualquer momento sem precisar rolar a página.

#### Acceptance Criteria

1. WHILE o viewport possui largura igual ou superior ao Breakpoint_Desktop, THE Compact_Toolbar SHALL permanecer fixa no topo da Editor_Column (sticky) de modo que o botão "Baixar PDF" esteja sempre visível na viewport.
2. WHILE o viewport possui largura igual ou superior ao Breakpoint_Desktop E o usuário rola a Editor_Column, THE Compact_Toolbar SHALL manter-se visível no topo da área visível com posicionamento sticky.
3. WHILE o viewport possui largura inferior ao Breakpoint_Desktop, THE Editor_Layout SHALL exibir um elemento fixo (fixed) contendo o botão "Baixar PDF" que permanece visível independentemente da posição de scroll.
4. THE Editor_Layout SHALL garantir que o botão "Baixar PDF" não seja ocultado por nenhum outro elemento da interface em qualquer posição de scroll.
5. WHILE o viewport possui largura inferior ao Breakpoint_Desktop, THE elemento fixo com o botão "Baixar PDF" SHALL ser posicionado na parte inferior da tela com z-index suficiente para não ser sobreposto por outros elementos.

### Requirement 6: Preservação de funcionalidades existentes

**User Story:** Como usuário, quero que todas as funcionalidades atuais da tela de edição continuem funcionando após a refatoração do layout, para que eu não perca nenhuma capacidade.

#### Acceptance Criteria

1. THE Editor_Layout SHALL preservar a funcionalidade de auto-save do formulário de edição.
2. THE Editor_Layout SHALL preservar a funcionalidade de exportação para PDF.
3. THE Editor_Layout SHALL preservar a funcionalidade de cópia de link público.
4. THE Editor_Layout SHALL preservar a funcionalidade de troca de template com verificação de paywall.
5. THE Editor_Layout SHALL preservar a funcionalidade de abertura do modal de análise.
6. THE Editor_Layout SHALL preservar a navegação de retorno à lista de currículos.
7. WHEN o parâmetro de URL "mode=edit" está presente, THE Editor_Layout SHALL rolar automaticamente até o formulário de edição.
