# Plano — Upload, Preview e Revisão do Currículo no Canvas

## Objetivo

Evoluir a última tela do Canvas antes dos planos e do pagamento, mantendo o shell existente do Applin:

- logo e header atuais;
- barra de progresso;
- botão voltar e botão fechar;
- CTA fixo inferior;
- composição mobile e espaçamentos existentes;
- tela de planos e checkout preexistentes.

O fluxo deverá remover a tela de onboarding e o caminho posterior de labor illusion, insights e revisão como telas separadas. A leitura do currículo continuará sendo usada para preencher um resumo na própria tela de upload, sem criar uma nova etapa visual.

## Fluxo desejado

```text
E-mail
→ Situação
→ Experiência
→ Profissão
→ Vaga opcional
→ Upload do currículo
   ├─ Preview recolhível
   ├─ Resumo dos dados identificados
   └─ Revisar dados e insights
→ Planos existentes
→ Checkout existente
```

O e-mail continua sendo a primeira pergunta porque é utilizado na recuperação, entrega e checkout.

## Última tela antes dos planos

Arquivo principal a evoluir:

- `apps/front/src/features/canvas/onboarding/ResumeUploadStep.tsx`

A tela continuará sendo uma única tela de upload. Não criar uma tela adicional chamada “currículo submetido”.

### Estado sem arquivo

Exibir:

- heading atual da etapa de upload;
- dropzone existente;
- formatos aceitos;
- aviso de privacidade/uso dos dados;
- CTA fixo para enviar o currículo.

### Estado com arquivo

Manter o dropzone disponível para troca do arquivo e exibir abaixo dele:

1. seção recolhível de preview;
2. resumo dos dados identificados;
3. botão de revisão de dados e insights;
4. CTA fixo para continuar para os planos.

## Seção de preview recolhível

O preview deverá iniciar aberto após um upload bem-sucedido.

Cabeçalho da seção:

- título: `Currículo submetido`;
- nome do arquivo, quando disponível;
- chevron indicando aberto/fechado;
- botão ou elemento semântico com `aria-expanded` e `aria-controls`.

Ao clicar no cabeçalho:

- esconder ou mostrar o conteúdo do preview;
- manter o arquivo e os dados já lidos;
- não reiniciar o upload nem a leitura.

Renderização prevista:

- PDF: reutilizar o preview PDF/local já existente ou `PdfPagePreview` quando compatível;
- imagem: usar URL local temporária e revogá-la no unmount/troca do arquivo;
- DOC/DOCX: exibir fallback de arquivo enviado enquanto não houver conversão visual compatível;
- não fazer uma nova chamada de backend apenas para desenhar o preview original.

## Resumo dos dados identificados

Abaixo do preview, exibir um card compacto com o título:

`Encontramos estas informações no seu currículo`

O resumo deverá apresentar, quando disponíveis:

- nome completo identificado;
- quantidade de experiências profissionais;
- quantidade de formações/educações;
- quantidade de habilidades;
- cidade/estado, se identificado;
- telefone, se identificado;
- LinkedIn, se identificado;
- indicação de campos ausentes ou incompletos.

Exemplo de composição:

```text
Encontramos estas informações no seu currículo

Nome: Genildo B.
3 experiências
2 formações
8 habilidades
Cidade: Recife, PE

Alguns dados podem precisar de revisão.

[ Revisar dados e insights ]
```

O card não deverá prometer que a leitura está correta. Usar uma mensagem curta como:

`Confira os dados antes de continuar. Você poderá corrigir qualquer informação.`

## Botão de revisão de dados e insights

O botão deverá aparecer abaixo do resumo, na mesma tela de upload:

`Revisar dados e insights`

Ao clicar:

- abrir uma área expansível na própria tela ou um painel interno no mesmo shell;
- não navegar para uma nova rota;
- não exibir labor illusion;
- não exibir uma tela de relatório separada.

O painel de revisão deverá permitir editar:

- nome completo;
- cidade/estado;
- telefone;
- LinkedIn;
- experiências: cargo, empresa, período e descrição;
- formação: curso, instituição e período;
- habilidades: adicionar e remover tags.

Também deverá exibir os insights encontrados de forma compacta:

- pontos identificados com sucesso;
- campos ausentes ou incompletos;
- recomendações simples de preenchimento;
- sem nota de contratação, promessa de entrevista ou score apresentado como garantia.

Ao salvar a revisão:

- atualizar o resumo da tela de upload;
- persistir os dados no draft do Canvas;
- manter o usuário na mesma etapa;
- liberar o CTA de planos sem exigir nova leitura do arquivo.

## Remoção do onboarding

Arquivos e pontos a alterar:

- `apps/front/src/components/canvas/CanvasFlow.tsx`;
- `apps/front/src/features/canvas/wizard/useCanvasWizard.ts`;
- `apps/front/src/features/canvas/domain/canvas.steps.ts`;
- `apps/front/src/features/canvas/domain/canvas.constants.ts`.

Alterações:

- iniciar o Canvas em `email`;
- remover `WelcomeCarousel` do fluxo ativo;
- remover o uso de `WELCOME_SEEN_KEY`;
- manter compatibilidade de recuperação para drafts antigos que estejam em `welcome`;
- começar a barra em `Etapa 1 de 6` na pergunta de e-mail.

## Remoção do labor illusion e das telas de insights

Remover do fluxo ativo do `CanvasFlow`:

- `analysis_processing`;
- `analysis_report`;
- `data_review` como etapa independente;
- `LaborIllusion`;
- `AnalysisReport`;
- chamadas automáticas de extração/polling iniciadas no upload;
- CTA separado “Analisar meu currículo antes”.

A leitura dos dados poderá continuar existindo como serviço de suporte ao resumo e à revisão. O que será removido é a jornada visual separada e obrigatória.

Os endpoints de extração do backend não deverão ser apagados sem confirmar que não são usados por `ResultFlow`, geração pós-pagamento ou outras telas.

## Simplificação do wizard

O fluxo Canvas 3 ativo deverá ficar:

```text
email
situation
experience
profession
job
resume
plans
checkout_tracking
```

O estado de upload com arquivo deverá continuar na etapa `resume`. Não criar uma nova tela visual para `submitted`.

Se o estado `submitted` for mantido apenas para compatibilidade de drafts antigos, ele deverá ser normalizado para `resume` com arquivo ou diretamente para `plans`, conforme o progresso salvo.

No `useCanvasWizard`:

- remover `ANALYSIS_BRANCH` do fluxo ativo;
- remover `goToAnalysis`;
- fazer o voltar de `plans` retornar para `resume`;
- preservar o comportamento do wizard legado usado por outras áreas;
- manter `checkout_tracking` conectado ao checkout existente.

## Persistência e recuperação

O draft deverá persistir:

- e-mail;
- situação;
- experiência;
- profissão;
- descrição da vaga;
- arquivo no IndexedDB;
- dados identificados e revisados;
- etapa atual.

Migração de drafts antigos:

- `welcome` → primeira pergunta incompleta ou `email`;
- `analysis_processing` → `resume` com arquivo ou `plans`;
- `analysis_report` → `resume` com arquivo ou `plans`;
- `data_review` → `resume` com arquivo ou `plans`;
- `checkout_tracking` → continuar acompanhando o pagamento.

Qualquer polling de análise em andamento deverá ser cancelado ao carregar a nova versão do Canvas.

## Checkout e planos

Não criar checkout novo.

O caminho após o CTA da tela de upload deverá continuar usando:

- `CanvasPreGenerationOffer`;
- `useCheckoutTracker`;
- checkout Mercado Pago existente;
- status inline existente;
- página de pedido existente após pagamento.

O botão da tela de upload apenas deverá encaminhar para os planos. A seleção de plano e abertura do pagamento permanecem nos componentes preexistentes.

## Arquivos prováveis de alteração

- `apps/front/src/components/canvas/CanvasFlow.tsx`;
- `apps/front/src/features/canvas/onboarding/ResumeUploadStep.tsx`;
- `apps/front/src/features/canvas/wizard/useCanvasWizard.ts`;
- `apps/front/src/features/canvas/domain/canvas.steps.ts`;
- `apps/front/src/features/canvas/domain/canvas.types.ts`;
- `apps/front/src/features/canvas/domain/canvas.schemas.ts`;
- `apps/front/src/components/canvas/canvasRecovery.ts` ou equivalente de recovery;
- testes do wizard, recovery e upload.

Arquivos a retirar do fluxo ativo após confirmar que não possuem outros consumidores:

- `WelcomeCarousel.tsx`;
- `LaborIllusion.tsx`;
- `AnalysisReport.tsx`;
- `DataReviewForm.tsx`.

Esses arquivos só deverão ser apagados depois de uma busca global por imports e testes.

## Critérios de aceite

- A primeira tela do Canvas é a pergunta de e-mail, sem onboarding.
- O usuário chega às perguntas sem labor illusion.
- O upload não abre uma tela de análise.
- O preview aparece abaixo do upload e pode ser recolhido.
- O resumo mostra nome, quantidades de experiências, formações e habilidades quando disponíveis.
- O botão `Revisar dados e insights` abre a revisão na mesma tela.
- A revisão atualiza o resumo e o draft.
- O CTA da última tela leva diretamente aos planos existentes.
- Nenhum checkout paralelo é criado.
- Header, logo, barra, voltar, CTA fixo e proporções mobile permanecem preservados.
- Upload, troca de arquivo, recuperação, planos e checkout continuam funcionando.

## Testes e validação

Adicionar ou atualizar testes para:

- início direto em `email`;
- ausência de transições para onboarding e análise;
- upload sem chamada automática de labor/análise;
- preview aberto por padrão;
- abrir/fechar preview via teclado e clique;
- limpeza de URLs temporárias;
- resumo com contagens corretas;
- revisão e persistência dos campos editados;
- recuperação de drafts antigos;
- encaminhamento direto para planos.

Executar:

- lint;
- typecheck/build;
- testes do wizard;
- testes de recovery;
- testes do upload/preview/revisão;
- testes de checkout existentes;
- revisão visual em 554px × 846px nos estados sem arquivo, com preview aberto, preview recolhido e planos.

## Resultado esperado

O Canvas ficará mais curto e direto, sem onboarding e sem a jornada de labor/análise como telas intermediárias. O usuário fará o upload, poderá conferir e corrigir os dados lidos na própria tela e seguirá diretamente para a tela de planos e checkout que já existem no Applin.
