# Fluxo de geração de currículo — Applin

## Decisão de produto

Manter a tela **Novo currículo** como uma página própria com formulário compacto dentro de um card largo. As imagens de referência devem ser usadas apenas como **direção geral de layout, espaçamento, hierarquia visual e tom de interface**, não como especificação final obrigatória de UI.

Após a geração bem-sucedida, o usuário deve ser redirecionado para a página principal **Seus currículos**, onde será exibido automaticamente um modal de **análise da geração** referente ao currículo recém-criado.

O fluxo recomendado é:

```text
Novo currículo
   ↓
Gerar currículo otimizado
   ↓
Processamento com etapas visíveis
   ↓
Seus currículos + modal de análise da geração
   ↓
Revisar no editor / Baixar PDF / Fechar
```

## Objetivo

Criar uma experiência de geração mais coesa, clara e orientada à missão do Applin: ajudar o usuário a entender, melhorar, revisar e usar sua narrativa profissional em uma candidatura real.

A página **Novo currículo** continua responsável por coletar os dados necessários para geração. A página **Seus currículos** continua sendo o hub principal do produto. O modal pós-geração funciona como uma etapa de orientação, mostrando ao usuário o alinhamento com a vaga, pontos fortes, pontos de atenção e próximos passos.

O objetivo não é criar uma nova tela de relatório neste momento.

## Princípios de UX

1. **Clareza antes de complexidade**  
   O usuário deve entender rapidamente o que precisa preencher e o que acontecerá depois.

2. **Missão visível na experiência**  
   A interface deve reforçar que o Applin adapta o currículo com base na vaga, mas não inventa experiências.

3. **Revisão antes de confiança cega**  
   O usuário deve ser incentivado a revisar o currículo antes de usar em uma candidatura real.

4. **Download como concretização de valor**  
   O PDF é o momento em que o valor do produto se materializa. O CTA de download precisa continuar visível e claro.

5. **Design limpo, premium e funcional**  
   Usar espaçamento confortável, hierarquia forte, cards bem definidos, cores consistentes e poucas distrações.

## Direção visual geral

As imagens de referência indicam a direção desejada, mas não devem ser copiadas literalmente.

Diretrizes:

- layout limpo e espaçoso;
- fundo claro com sensação premium;
- cards brancos com borda sutil e sombra leve;
- amarelo/dourado como cor de ação e destaque;
- azul escuro/cinza azulado para texto principal;
- ícones simples para orientar o usuário;
- CTA primário bem destacado;
- uso moderado de badges e blocos informativos;
- responsividade obrigatória para desktop e mobile.

Evitar:

- excesso de elementos decorativos;
- muitos CTAs competindo;
- textos longos dentro dos cards;
- modal visualmente pesado;
- score de compatibilidade parecendo promessa de contratação;
- claims agressivos como “garanta sua vaga”.

## Página “Novo currículo”

A tela **Novo currículo** deve conter um formulário compacto dentro de um card largo.

### Elementos principais

- botão **Voltar**;
- título **Novo currículo**;
- subtítulo explicando o objetivo da geração;
- campo **Contexto da vaga**;
- campo **Seu currículo base** com opções **Arquivo** e **Texto**;
- seleção de **Idioma final**;
- informação clara sobre consumo de crédito;
- botão **Gerar currículo otimizado**;
- painel lateral com explicação curta do processo.

### Copy recomendada

Título:

```text
Novo currículo
```

Subtítulo:

```text
Crie uma versão adaptada do seu currículo para uma vaga específica.
```

Microcopy do campo de vaga:

```text
Cole a descrição completa da vaga. Vamos usar requisitos, responsabilidades e palavras-chave para adaptar seu currículo.
```

Placeholder:

```text
Cole a descrição da vaga aqui...
```

Upload:

```text
Arraste seu currículo ou clique para adicionar
PDF ou DOCX até 5MB
```

Ajuda de upload:

```text
Prefira arquivos com texto selecionável. PDFs escaneados podem não ser lidos corretamente.
```

Crédito:

```text
Esta geração usará 1 crédito apenas se for concluída com sucesso.
Você tem {credits} créditos disponíveis.
```

CTA:

```text
Gerar currículo otimizado
```

### Painel lateral “Como funciona”

Usar o painel lateral para explicar o valor da geração, não como tutorial genérico.

Conteúdo recomendado:

```text
1. Entendemos a vaga
Identificamos requisitos, responsabilidades e palavras-chave importantes.

2. Lemos seu currículo
Compreendemos suas experiências, conquistas e competências.

3. Adaptamos sem inventar
Reorganizamos e destacamos suas experiências reais para a vaga.

4. Você revisa e decide
Confira tudo, ajuste se quiser e baixe o PDF final.
```

Bloco informativo final:

```text
Após gerar, você será levado ao editor para revisar, ajustar o template e baixar o PDF.
```

Ou, se o fluxo abrir primeiro o modal de análise:

```text
Após gerar, você verá uma análise da vaga e poderá revisar ou baixar o PDF.
```

## Estrutura conceitual da página

```text
[Voltar]  Novo currículo
          Crie uma versão adaptada do seu currículo para uma vaga específica.

----------------------------------------------------------------------------
| 1. Contexto da vaga                         | Como funciona              |
| [textarea]                                  | 1. Entendemos a vaga       |
| contador de caracteres                      | 2. Lemos seu currículo     |
|                                             | 3. Adaptamos sem inventar  |
| 2. Seu currículo base                       | 4. Você revisa e decide    |
| [Arquivo] [Texto]                           |                             |
| [dropzone / textarea]                       | Crédito                    |
|                                             | Esta geração usará 1       |
| 3. Idioma final                             | crédito apenas se concluir |
| [Português] [English] [Español]             | com sucesso.               |
|                                             |                             |
| [Cancelar]      [Gerar currículo otimizado] | [info box]                  |
----------------------------------------------------------------------------
```

## Estado de processamento

Ao clicar em **Gerar currículo otimizado**, a interface deve entrar em estado de processamento.

Recomendações:

- desabilitar botão de submit;
- evitar múltiplos envios;
- preservar os dados preenchidos em caso de erro;
- informar que a geração pode levar alguns segundos;
- exibir etapas visuais simples.

Exemplo:

```text
Gerando seu currículo otimizado...

✓ Lendo currículo base
✓ Analisando descrição da vaga
• Adaptando conteúdo
• Montando currículo final
```

Regras:

- não permitir duplo clique;
- não limpar o formulário em caso de erro;
- se falhar antes de geração válida, não consumir crédito;
- se houver falha depois de consumo, manter regra de refund existente.

## Após geração bem-sucedida

Quando a geração for concluída com sucesso, o sistema deve:

1. criar o currículo no backend;
2. salvar os dados do currículo gerado;
3. salvar a análise da vaga vinculada ao currículo;
4. consumir o crédito conforme a regra atual do produto;
5. redirecionar para **Seus currículos**;
6. garantir que o currículo recém-criado apareça na lista;
7. abrir automaticamente o modal de análise referente ao currículo recém-gerado.

Fluxo:

```text
Geração concluída
   ↓
Criar currículo
   ↓
Salvar análise vinculada
   ↓
Redirecionar para /curriculos
   ↓
Destacar currículo recém-criado
   ↓
Abrir modal de análise
```

## Página “Seus currículos” com modal aberto

Ao retornar para a página principal, o usuário deve ver:

- lista de currículos;
- novo currículo já disponível;
- modal de análise aberto automaticamente.

O currículo recém-criado pode receber destaque temporário:

- borda sutil amarela;
- badge **Novo**;
- highlight visual por alguns segundos.

## Modal de análise da geração

O modal deve funcionar como resumo executivo da geração.

Título:

```text
Currículo gerado com sucesso
```

Subtítulo:

```text
Veja o alinhamento com a vaga antes de revisar ou baixar seu currículo.
```

### Conteúdo do modal

O modal deve exibir:

- alinhamento com a vaga;
- pontos fortes;
- pontos de atenção;
- recomendações;
- idioma final;
- template utilizado;
- crédito utilizado;
- próximo passo recomendado;
- mensagem ética sobre não inventar experiências.

### Nomenclatura recomendada

Usar:

```text
Alinhamento com a vaga
```

Evitar:

```text
Compatibilidade com a vaga
```

Motivo: “compatibilidade” pode parecer uma nota absoluta. “Alinhamento” comunica melhor que é uma orientação para revisão.

### Exemplo de conteúdo

```text
Alinhamento com a vaga: 68%

Seu currículo está parcialmente alinhado com os requisitos identificados.

1. Pontos fortes
- Experiência com Java
- Projetos backend
- Conhecimento em APIs REST

2. Pontos de atenção
- A vaga menciona C#, mas seu currículo destaca Java
- A vaga pede SQL Server, mas isso não aparece no currículo
- Faltam evidências claras de testes automatizados

3. Recomendações
- Destaque projetos com APIs REST
- Mencione SQL apenas se você realmente tiver experiência
- Ajuste o resumo para a vaga de backend júnior
```

Mensagem ética no rodapé do modal:

```text
A IA melhora sua apresentação, mas não inventa experiências. Revise tudo antes de enviar.
```

Aviso sobre score:

```text
Esta análise é uma orientação para revisão. Ela não garante aprovação ou entrevista.
```

## Informações laterais do modal

O modal pode conter um bloco lateral com:

```text
Idioma
Português

Template
Harvard

Crédito utilizado
1

Próximo passo recomendado
Revise o currículo antes de enviar para uma candidatura real.
```

## Ações do modal

O modal deve oferecer três ações principais:

```text
[Fechar] [Revisar no editor] [Baixar PDF]
```

### Hierarquia recomendada

Para o estágio atual do produto:

- **Baixar PDF**: ação primária;
- **Revisar no editor**: ação secundária forte;
- **Fechar**: ação terciária.

Motivo:

- o produto deve incentivar revisão;
- mas o download é a concretização do valor;
- o histórico de validação mostrou que o usuário precisa encontrar o download com clareza.

Texto recomendado para a ação de edição:

```text
Revisar no editor
```

Evitar:

```text
Editar currículo
```

Motivo: “editar” soa como trabalho. “Revisar” reforça confiança, cuidado e controle.

## Comportamento esperado do modal

### Ao clicar em “Revisar no editor”

O usuário deve ser levado para a tela de edição do currículo recém-criado.

```text
/curriculos/{id}/editar
```

A tela de edição deve abrir com:

- dados gerados carregados;
- preview ativo;
- template selecionado;
- salvamento funcionando;
- possibilidade de baixar PDF.

### Ao clicar em “Baixar PDF”

O sistema deve gerar ou baixar o PDF usando a versão mais recente do currículo.

Regras:

- garantir que o currículo foi criado corretamente;
- garantir que dados obrigatórios existem;
- usar o template selecionado;
- manter a lógica atual de exportação;
- evitar múltiplos downloads por duplo clique;
- exibir estado de loading no botão durante a ação.

### Ao clicar em “Fechar”

O modal fecha e o usuário permanece na página **Seus currículos**.

O currículo recém-criado continua visível na lista.

### Ao fechar pelo “X”

Mesmo comportamento do botão **Fechar**.

## Reabrir a análise depois

A análise não deve existir apenas no momento pós-geração. Ela deve ficar salva e associada ao currículo.

No card do currículo, incluir futuramente uma ação no menu:

```text
⋯
- Revisar
- Baixar PDF
- Ver análise
- Excluir
```

A ação **Ver análise** deve reabrir o mesmo modal ou abrir um painel equivalente.

## Regras de negócio importantes

- Não consumir crédito antes da confirmação/geração válida.
- Não criar currículo inconsistente em caso de erro.
- Não abrir modal de análise sem currículo criado.
- Não perder vínculo entre currículo e análise.
- Não duplicar currículo se o usuário atualizar a página após geração.
- Evitar múltiplos submits durante o processamento.
- Preservar o comportamento atual de download de PDF.
- Preservar o comportamento atual de edição e preview.
- Manter validação de crédito antes de gerar e antes de exportar quando aplicável.
- Backend continua sendo autoridade para `credits`, `creditsExpiry`, ownership e download seguro.

## Regras técnicas sugeridas

### Persistência da análise

Salvar a análise vinculada ao currículo gerado.

Exemplo conceitual:

```json
{
  "resumeId": "resume_123",
  "alignmentScore": 68,
  "strengths": [
    "Experiência com Java",
    "Projetos backend",
    "Conhecimento em APIs REST"
  ],
  "attentionPoints": [
    "A vaga menciona C#, mas seu currículo destaca Java",
    "A vaga pede SQL Server, mas isso não aparece no currículo",
    "Faltam evidências claras de testes automatizados"
  ],
  "recommendations": [
    "Destacar projetos com APIs REST",
    "Mencionar SQL apenas se você realmente tiver experiência",
    "Ajustar o resumo para a vaga de backend júnior"
  ],
  "language": "pt",
  "template": "harvard",
  "creditsUsed": 1,
  "createdAt": "2026-05-13T00:00:00.000Z"
}
```

### Redirecionamento pós-geração

Após sucesso, redirecionar para a tela principal com parâmetro temporário:

```text
/curriculos?generatedResumeId=resume_123&showAnalysis=true
```

Ao carregar a página:

1. buscar o currículo recém-gerado;
2. buscar a análise vinculada;
3. abrir o modal automaticamente;
4. limpar o parâmetro da URL após abrir o modal para evitar replay em refresh.

### Estado local recomendado

```text
selectedGeneratedResumeId
isGenerationAnalysisModalOpen
generationAnalysisData
isDownloadingPdf
isOpeningEditor
```

## Instrumentação recomendada

Adicionar ou preservar eventos:

```text
novo_curriculo_aberto
job_description_colada
arquivo_curriculo_upload_iniciado
arquivo_curriculo_upload_concluido
clicou_gerar_curriculo
confirmou_consumo_credito
geracao_iniciada
geracao_concluida
geracao_falhou
analise_pos_geracao_visualizada
clicou_revisar_no_editor
clicou_baixar_pdf
download_url_gerada
download_concluido
download_falhou
modal_analise_fechado
ver_analise_clicado
```

Não registrar:

- texto completo do currículo;
- descrição completa da vaga;
- dados pessoais sensíveis.

## Critérios de aceite

- A tela **Novo currículo** continua existindo como página própria.
- As imagens de referência são usadas apenas como direção visual geral, não como especificação final exata.
- A tela de geração usa formulário compacto dentro de card largo.
- O usuário consegue gerar currículo a partir de arquivo.
- O usuário consegue gerar currículo a partir de texto.
- O usuário consegue selecionar idioma final.
- O usuário entende que a geração usa 1 crédito apenas se concluída com sucesso.
- O crédito é consumido somente após geração válida, respeitando a regra atual.
- Durante processamento, o botão fica desabilitado e evita duplo submit.
- Após sucesso, o usuário é redirecionado para **Seus currículos**.
- O currículo recém-criado aparece na lista.
- O modal de análise abre automaticamente.
- O modal mostra alinhamento, pontos fortes, pontos de atenção e recomendações.
- O modal informa idioma, template, crédito utilizado e próximo passo.
- O modal deixa claro que a IA não inventa experiências.
- O modal permite revisar no editor.
- O modal permite baixar PDF.
- O modal pode ser fechado sem perder o currículo gerado.
- A análise fica salva e associada ao currículo para consulta futura.
- O fluxo não quebra edição, preview, template, salvar, copiar link ou baixar PDF.
- O layout é responsivo em desktop e mobile.

## Instrução pronta para o agent

```text
Alinhe o fluxo da página “Novo currículo” com o modal de análise pós-geração.

Importante:
As imagens fornecidas são apenas referências gerais de layout, espaçamento, tom visual e hierarquia. Não copie a interface literalmente. Use-as como direção visual para criar uma experiência limpa, premium, clara e alinhada à missão do Applin.

Objetivo:
Manter a tela “Novo currículo” como uma página própria com formulário compacto dentro de card largo. Após a geração bem-sucedida, o usuário deve ser redirecionado para a página principal “Seus currículos”, onde um modal de análise deve abrir automaticamente para o currículo recém-gerado.

Fluxo esperado:
1. Usuário acessa “Novo currículo”.
2. Usuário preenche descrição da vaga, currículo base e idioma final.
3. Usuário clica em “Gerar currículo otimizado”.
4. Sistema entra em estado de processamento.
5. Após sucesso:
   - cria o currículo no backend;
   - salva a análise de alinhamento vinculada ao currículo;
   - consome o crédito conforme a regra atual;
   - redireciona para “Seus currículos”;
   - exibe o currículo recém-criado na lista;
   - abre automaticamente o modal de análise.

Tela “Novo currículo”:
- Formulário compacto dentro de card largo.
- Campos: descrição da vaga, currículo base por arquivo ou texto, idioma final.
- Painel lateral com “Como funciona”.
- Copy do painel:
  1. Entendemos a vaga
  2. Lemos seu currículo
  3. Adaptamos sem inventar
  4. Você revisa e decide
- Informar: “Esta geração usará 1 crédito apenas se for concluída com sucesso.”

Modal de análise:
O modal deve exibir:
- título “Currículo gerado com sucesso”;
- subtítulo “Veja o alinhamento com a vaga antes de revisar ou baixar seu currículo.”;
- alinhamento com a vaga;
- pontos fortes;
- pontos de atenção;
- recomendações;
- idioma;
- template;
- crédito utilizado;
- próximo passo recomendado;
- aviso: “A IA melhora sua apresentação, mas não inventa experiências. Revise tudo antes de enviar.”

Ações do modal:
- Fechar;
- Revisar no editor;
- Baixar PDF.

Hierarquia:
- Baixar PDF como ação primária.
- Revisar no editor como ação secundária forte.
- Fechar como ação terciária.

Regras obrigatórias:
- Não quebrar a lógica atual de geração.
- Não quebrar o consumo de créditos.
- Não consumir crédito antes de geração válida.
- Não criar currículo inconsistente em caso de erro.
- Não perder o vínculo entre currículo e análise.
- Permitir reabrir a análise futuramente pelo card do currículo.
- Se o usuário fechar o modal, ele permanece em “Seus currículos” com o novo currículo visível.
- Se clicar em “Revisar no editor”, deve abrir a tela de edição do currículo recém-criado.
- Se clicar em “Baixar PDF”, deve baixar o PDF do currículo recém-criado.
- Não registrar conteúdo completo do currículo nem descrição completa da vaga em analytics.

Critérios de aceite:
- A geração funciona a partir da página “Novo currículo”.
- Após sucesso, o usuário é levado para “Seus currículos”.
- O modal de análise abre automaticamente.
- O novo currículo aparece na listagem.
- O modal mostra análise completa.
- As ações do modal funcionam corretamente.
- A análise fica salva e associada ao currículo.
- O layout final é responsivo e segue a direção visual geral das referências, sem copiar rigidamente as imagens.
```
