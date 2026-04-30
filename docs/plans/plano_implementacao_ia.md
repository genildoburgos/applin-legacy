Este é o Applin, um SaaS que gera currículos adaptados para vagas usando IA. Estou testando o MVP e preciso corrigir/melhorar o fluxo de edição, preview e exportação do currículo.

Contexto técnico:

/api -> API em NestJS hospedada na AWS
/front -> Frontend em Next.js com TailwindCSS

Documentações de referência:

/api referência -> /home/genildo/Área de trabalho/applin/docs/api_reference.md
boas práticas front -> /home/genildo/Área de trabalho/applin/docs/boas_praticas_frontend_mvp.md
fluxo -> /home/genildo/Área de trabalho/applin/docs/fluxo_completo_api_applin.md

Objetivo:

Ajustar o fluxo atual para que o usuário entenda claramente que o currículo foi otimizado pela IA, possa revisar/editar o conteúdo, visualizar o preview e exportar o PDF somente quando tiver créditos disponíveis.

Também preciso resolver problemas de layout, navegação, atualização de créditos e clareza das ações principais.

Telas envolvidas:

- Página “Meus currículos”
- Tela de preview do currículo
- Modal ou área de edição do currículo
- Header com créditos
- Fluxo de exportação PDF
- Logout

Correções e melhorias necessárias:


3. Alerta de revisão antes da exportação

Problema:
O alerta atual informa que o usuário precisa revisar, mas pode ficar genérico.

Substituir ou ajustar para algo mais claro:

Título:
Revise antes de exportar

Texto:
Este currículo foi otimizado pela IA com base na vaga informada. Você pode editar o conteúdo e visualizar o preview gratuitamente. Para gerar o PDF final, será necessário usar 1 crédito.

Ações sugeridas:

- Editar currículo
- Comprar créditos
- Exportar PDF, quando houver créditos disponíveis

4. Botão de exportação não avança corretamente

Problema:
Mesmo clicando em “Exportar PDF”, o usuário não consegue sair da etapa de preview ou concluir claramente a exportação.

Investigar e corrigir:

- Se o botão está chamando a função correta
- Se o estado da etapa atual está sendo atualizado
- Se existe bloqueio por créditos sem feedback visual claro
- Se o endpoint de exportação está retornando erro não tratado
- Se o loading, sucesso e erro estão sendo exibidos corretamente
- Se o fluxo redireciona ou libera o download após a exportação

Resultado esperado:
Ao clicar em “Exportar PDF”:

- Se houver créditos, gerar o PDF, consumir o crédito, atualizar o header e liberar download/visualização
- Se não houver créditos, bloquear a exportação e exibir CTA claro para compra de créditos
- Em caso de erro, mostrar mensagem clara para o usuário

5. Header de créditos não atualiza após gerar currículo/exportar PDF

Problema:
Após gerar/exportar o currículo, o crédito deveria mudar de 1 para 0, mas o header continua exibindo 1.

Investigar:

- Se o backend está debitando o crédito corretamente
- Se o frontend está usando cache stale
- Se o estado global do usuário/créditos está sendo atualizado após a mutação
- Se é necessário refetch do endpoint de créditos/perfil após geração/exportação
- Se React Query, SWR, Zustand, Context API ou outro estado está mantendo dados antigos
- Se o header lê créditos de fonte diferente da tela de geração

Resultado esperado:
Após consumir crédito:

- O valor no header deve ser atualizado imediatamente
- O usuário não deve conseguir exportar novamente sem crédito
- O estado visual deve refletir a resposta real da API

6. Layout do preview está com zoom excessivo

Problema:
A tela de preview passa a sensação de que tudo está grande demais, sem respiro visual e pouco clean.

Ajustar:

- Reduzir zoom padrão do preview
- Melhorar espaçamento entre header, alerta e área do currículo
- Centralizar melhor o documento
- Criar área de preview com aparência de página real
- Adicionar controle simples de visualização

Controles desejáveis para MVP:

- Ajustar à tela
- Zoom 75%, 100%, 125%
- Visualizar página inteira

Prioridade mínima:
Implementar pelo menos “Ajustar à tela” ou reduzir o zoom padrão para uma visualização mais confortável.

7. Problemas em tablet e responsividade

Problema:
Em dispositivos como tablet, o botão de preview sai do modal de edição e fica sobreposto entre o modal e o background.

Corrigir:

- Responsividade do modal
- Posição dos botões em breakpoints médios
- Z-index
- Overflow
- Largura máxima do modal
- Scroll interno
- Comportamento de botões fixos/sticky

Resultado esperado:
Em tablet:

- Nenhum botão deve sair do modal
- Nenhum elemento deve ficar sobreposto ao background
- As ações principais devem continuar visíveis e acessíveis
- O preview deve se adaptar sem quebrar layout

8. Currículos grandes ficam cortados no final do modal de preview

Problema:
Em currículos longos, o final do currículo fica escondido no modal de preview, exigindo rolagem desconfortável para o usuário visualizar tudo.

Ajustar:

- Altura máxima do container de preview
- Scroll interno previsível quando necessário
- Evitar que o conteúdo fique escondido atrás de footer ou botões fixos
- Garantir padding inferior suficiente
- Avaliar separar preview em página dedicada em vez de modal

Resultado esperado:
O usuário deve conseguir visualizar todo o currículo sem conteúdo cortado. Se houver scroll, ele deve ser natural, claro e restrito à área correta.

9. Página “Meus currículos” precisa comunicar melhor o status

Problema:
O card usa “Pronto”, mas isso não explica se está pronto para exportar, revisar ou editar.

Ajustar status para:

- “Pronto para revisão”
- “Exportado”
- “Rascunho”
- “Aguardando crédito”, se aplicável

Melhorar card para exibir:

- Título da vaga/currículo
- Empresa, se houver
- Idioma
- Modelo usado
- Última atualização
- Status claro
- Ação principal: “Abrir”
- Ações secundárias opcionais: “Duplicar” e “Excluir”

10. Mostrar contexto da vaga usada na otimização

Problema:
O preview não reforça claramente para qual vaga o currículo foi otimizado.

Adicionar bloco informativo no topo:

Otimizado para:
- Cargo: [nome da vaga]
- Empresa: [empresa, se houver]
- Idioma: PT
- Modelo: Profissional
- Status: Pronto para revisão

Resultado esperado:
O usuário deve entender rapidamente qual currículo está revisando e para qual vaga ele foi adaptado.

11. Adicionar indicadores simples da IA

Para aumentar a percepção de valor do produto no MVP, adicionar um pequeno bloco de análise da IA.

Exemplo:

Análise da IA:
- Compatibilidade com a vaga: Alta
- Palavras-chave aplicadas: 12
- Seções otimizadas: Resumo, Experiência, Habilidades
- Pontos pendentes: Adicionar métricas/resultados

Caso ainda não exista suporte no backend, criar estrutura visual preparada para receber esses dados futuramente, podendo usar placeholders simples ou ocultar o bloco quando não houver dados.

12. Prioridade de implementação

Prioridade alta:

- Corrigir logout inconsistente
- Corrigir atualização dos créditos no header
- Corrigir exportação PDF e feedback quando não houver crédito
- Melhorar CTA da tela de preview
- Renomear “Editar dados” para “Editar currículo”
- Trocar “Voltar para o app” por “Voltar para meus currículos”
- Mostrar que exportar consome 1 crédito
- Corrigir layout quebrado em tablet
- Evitar corte do currículo no preview

Prioridade média:

- Melhorar card da listagem de currículos
- Mostrar contexto da vaga usada
- Reduzir zoom padrão do preview
- Adicionar controle “Ajustar à tela”
- Adicionar indicadores simples da IA

Prioridade baixa:

- Duplicar currículo
- Histórico de versões
- Comparação currículo original vs otimizado
- Sugestões inline por seção

13. Critérios de aceite

Logout:

- Ao clicar em “Sair”, o usuário sempre é deslogado
- Tokens/cookies/sessão são removidos
- Usuário é redirecionado corretamente
- Não permanece estado visual de usuário logado

Créditos:

- Header atualiza imediatamente após consumo de crédito
- Valor exibido corresponde ao backend
- Usuário com 0 créditos não consegue exportar PDF
- CTA de compra aparece claramente quando não há créditos

Preview/exportação:

- Usuário entende que está revisando o currículo antes de exportar
- Existe botão claro para voltar aos currículos
- Existe botão claro para editar currículo
- Existe botão claro para exportar ou comprar créditos
- Exportação mostra loading, sucesso e erro
- PDF é gerado/liberado quando há crédito

Layout:

- Preview não fica com zoom excessivo
- Tela tem mais respiro visual
- Currículos grandes não ficam cortados
- Tablet não apresenta botão sobreposto ou fora do modal
- O layout permanece usável em desktop, tablet e mobile

Listagem:

- Cards informam claramente o status do currículo
- Usuário consegue identificar para qual vaga o currículo foi otimizado
- Ação principal “Abrir” continua evidente

Resultado final esperado:

Quero que você analise o front e a API conforme necessário, proponha e implemente as correções no código respeitando as boas práticas existentes do projeto.

Antes de alterar código, verifique os documentos de referência:

- api_reference.md
- boas_praticas_frontend_mvp.md
- fluxo_completo_api_applin.md

Depois da implementação, retorne:

1. Resumo dos problemas encontrados
2. Arquivos alterados
3. Correções aplicadas
4. Pontos que ainda precisam de validação manual
5. Sugestões para próximas melhorias do MVP