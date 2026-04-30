Este é o Applin, um SaaS que gera currículos adaptados para vagas usando IA.

As correções anteriores de logout, fluxo confuso de preview/exportação, responsividade do modal de preview e atualização de créditos no header já foram aplicadas.

Agora quero focar nos ajustes restantes para melhorar a experiência do MVP, principalmente nas telas de “Meus currículos”, edição, preview e exportação.

Contexto técnico:

/api -> API em NestJS hospedada na AWS
/front -> Frontend em Next.js com TailwindCSS

Documentações de referência:

/api referência -> /home/genildo/Área de trabalho/applin/docs/api_reference.md
boas práticas front -> /home/genildo/Área de trabalho/applin/docs/boas_praticas_frontend_mvp.md
fluxo -> /home/genildo/Área de trabalho/applin/docs/fluxo_completo_api_applin.md

Objetivo:

Melhorar a clareza, usabilidade e percepção de valor do fluxo de currículos otimizados, sem criar funcionalidades complexas fora do escopo do MVP.

Antes de alterar código:

1. Ler os documentos de referência do projeto.
2. Verificar a estrutura atual do frontend e da API.
3. Identificar quais ajustes são somente front e quais dependem da API.
4. Evitar refatorações grandes sem necessidade.
5. Preservar o padrão visual existente do Applin.
6. Priorizar entregas simples, estáveis e compatíveis com MVP.

Ajustes necessários:

1. Melhorar os status dos currículos

Problema:
Na listagem, o status “Pronto” pode não deixar claro em qual etapa o currículo está.

Ajustar os textos de status para algo mais explícito:

- “Pronto para revisão”
- “Exportado”
- “Rascunho”
- “Aguardando crédito”, se aplicável

Resultado esperado:
O usuário deve entender rapidamente se o currículo ainda precisa ser revisado, se já foi exportado ou se está em rascunho.

Verificar:

- Onde os status são renderizados no frontend.
- Se os status vêm da API ou são calculados no front.
- Se existe enum/tipo compartilhado.
- Se a mudança exige apenas label visual ou alteração de contrato.

2. Melhorar o card da tela “Meus currículos”

Problema:
O card atual mostra poucas informações úteis para diferenciar currículos.

Ajustar o card para exibir de forma clara:

- Título do currículo ou cargo da vaga
- Empresa da vaga, se houver
- Idioma
- Modelo usado
- Última atualização
- Status claro
- Ação principal: “Abrir”

Ações secundárias opcionais, somente se já existirem no fluxo ou forem simples de implementar:

- “Duplicar”
- “Excluir”

Não implementar duplicação ou exclusão se isso exigir mudanças grandes na API. Nesse caso, apenas deixar como sugestão futura.

Resultado esperado:
O usuário deve conseguir identificar rapidamente qual currículo abrir, principalmente quando tiver vários currículos gerados.

3. Exibir o contexto da vaga no preview

Problema:
O preview do currículo não reforça suficientemente para qual vaga ele foi otimizado.

Adicionar um bloco informativo simples acima do preview:

Otimizado para:
- Cargo: [nome da vaga]
- Empresa: [empresa, se houver]
- Idioma: PT
- Modelo: Profissional
- Status: Pronto para revisão

Regras:

- Se alguma informação não existir, ocultar o campo ou exibir fallback amigável.
- Não mostrar valores técnicos, nulos ou undefined.
- Manter o bloco visualmente leve, sem poluir a tela.

Resultado esperado:
O usuário deve entender claramente que aquele currículo foi adaptado para uma vaga específica.

4. Refinar o alerta “Revise antes de exportar”

Problema:
O alerta precisa reforçar de forma objetiva o que o usuário pode fazer gratuitamente e o que consome crédito.

Usar uma copy semelhante a:

Título:
Revise antes de exportar

Texto:
Este currículo foi otimizado pela IA com base na vaga informada. Você pode editar o conteúdo e visualizar o preview gratuitamente. Para gerar o PDF final, será necessário usar 1 crédito.

Regras:

- Se o usuário tiver créditos, manter CTA de exportação disponível.
- Se o usuário tiver 0 créditos, exibir CTA claro para compra de créditos.
- Evitar textos longos ou repetitivos.

Resultado esperado:
O usuário deve entender a diferença entre revisar, editar, visualizar e exportar.

5. Ajustar nomenclaturas dos botões

Padronizar os textos dos botões principais:

- “Editar dados” -> “Editar currículo”
- “Voltar para o app” -> “Voltar para meus currículos”
- “Novo currículo” deve continuar como ação para iniciar nova geração
- “Exportar PDF” deve ser usado somente para a ação final de geração/download do PDF
- Quando não houver crédito, usar “Comprar créditos para exportar” ou “Comprar créditos”

Resultado esperado:
As ações devem ficar mais claras e orientadas ao objetivo do usuário.

6. Melhorar o conforto visual do preview

Problema:
Mesmo após os ajustes anteriores, o preview precisa ficar mais clean e confortável para leitura.

Ajustar visualmente:

- Reduzir sensação de zoom excessivo
- Aumentar respiro entre header, alerta e documento
- Centralizar melhor a folha do currículo
- Evitar que a folha pareça “colada” nos limites do container
- Manter o layout limpo em desktop, tablet e mobile

Implementar, se for simples:

- Botão “Ajustar à tela”
- Controle de zoom simples: 75%, 100%, 125%

Se o controle de zoom exigir muito esforço, priorizar apenas um zoom padrão mais confortável.

Resultado esperado:
O preview deve parecer uma folha real em uma área de visualização organizada, sem sensação de excesso de escala.

7. Adicionar indicadores simples de valor da IA

Objetivo:
Aumentar a percepção de valor da IA sem criar um módulo complexo.

Adicionar um pequeno bloco chamado “Análise da IA”, se os dados já existirem ou puderem ser derivados de forma simples.

Exemplo:

Análise da IA:
- Compatibilidade com a vaga: Alta
- Palavras-chave aplicadas: 12
- Seções otimizadas: Resumo, Experiência, Habilidades
- Pontos pendentes: Adicionar métricas/resultados

Regras:

- Não inventar dados se a API não fornecer.
- Se não houver dados disponíveis, não exibir o bloco ou exibir apenas informações realmente existentes.
- Se for necessário backend para isso, mapear como sugestão futura em vez de implementar de forma fake.

Resultado esperado:
Quando possível, o usuário deve perceber que a IA fez uma otimização real e direcionada.

8. Validar responsividade geral das telas principais

Mesmo com a correção anterior do modal, revisar novamente:

- Desktop
- Tablet
- Mobile

Validar:

- Sidebar
- Header
- Cards de currículos
- Área de preview
- Botões principais
- Alertas
- Modais
- Scroll da página
- Scroll interno do preview, se houver

Resultado esperado:
Nenhum botão deve ficar sobreposto, cortado ou inacessível. Nenhuma informação importante deve ficar escondida.

9. Melhorar estados de loading, erro e vazio

Verificar e ajustar estados simples:

Na tela “Meus currículos”:

- Loading ao carregar currículos
- Estado vazio quando não há currículos
- Erro ao falhar carregamento

No preview/exportação:

- Loading ao abrir currículo
- Loading ao exportar PDF
- Erro de exportação
- Erro por falta de crédito
- Sucesso após exportação

Sugestões de texto:

Estado vazio:
Você ainda não tem currículos otimizados.
Crie seu primeiro currículo adaptado para uma vaga usando IA.

Erro ao carregar:
Não foi possível carregar seus currículos. Tente novamente.

Erro ao exportar:
Não foi possível exportar o PDF. Tente novamente em instantes.

Sem crédito:
Você precisa de 1 crédito para exportar este currículo.

Resultado esperado:
O usuário sempre deve entender o que está acontecendo e qual ação pode tomar.

10. Revisar consistência visual com TailwindCSS

Verificar:

- Espaçamentos
- Cores
- Bordas
- Estados hover/focus
- Botões desabilitados
- Tipografia
- Cards
- Badges de status
- Responsividade

Regras:

- Manter o visual atual do Applin.
- Evitar criar um novo design system.
- Usar componentes e padrões já existentes no projeto.
- Evitar CSS solto se o padrão do projeto for Tailwind.

Prioridade de implementação:

Alta:

- Melhorar status dos currículos
- Melhorar card da listagem
- Exibir contexto da vaga no preview
- Refinar alerta de revisão/exportação
- Padronizar nomenclatura dos botões
- Melhorar estados de loading, erro e vazio

Média:

- Melhorar conforto visual do preview
- Revisar responsividade geral
- Ajustar espaçamentos, zoom e área da folha

Baixa:

- Controle manual de zoom
- Indicadores avançados da IA
- Duplicar currículo
- Excluir currículo
- Histórico de versões
- Comparação currículo original vs otimizado

Critérios de aceite:

1. Listagem de currículos

- Cards mostram informações úteis e claras.
- Status “Pronto” foi substituído por texto mais compreensível.
- Usuário consegue diferenciar currículos gerados para vagas diferentes.
- Estado vazio, loading e erro estão tratados.

2. Preview

- Usuário vê para qual vaga o currículo foi otimizado.
- O alerta explica claramente revisão, edição e exportação.
- Botões têm nomes claros e consistentes.
- Área do currículo tem layout mais limpo e confortável.

3. Créditos/exportação

- Exportar PDF continua condicionado a créditos disponíveis.
- Usuário com 0 créditos vê CTA claro para compra.
- Mensagens de falta de crédito são explícitas.
- Não criar fluxo duplicado ou ambíguo para exportação.

4. Responsividade

- Desktop, tablet e mobile permanecem usáveis.
- Nenhum botão fica sobreposto.
- Nenhum conteúdo importante fica cortado.
- Preview mantém leitura confortável.

5. Código

- Respeita as boas práticas do projeto.
- Evita refatorações desnecessárias.
- Mantém componentes reutilizáveis quando fizer sentido.
- Não adiciona dados falsos de IA.
- Não altera contrato da API sem necessidade.

Ao final, retornar:

1. Resumo dos ajustes implementados
2. Arquivos alterados
3. O que foi resolvido somente no frontend
4. O que exigiu ou exigiria mudança na API
5. Pontos de validação manual
6. Sugestões para próximas melhorias do MVP