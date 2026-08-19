# Wireframe low-fi — Canvas mobile do Applin

> **Fonte e escopo:** este low-fi acompanha a especificação mobile como representação visual textual do mesmo contrato. `Cabeçalho-1.pdf` é somente referência visual e ilustrativa, não contratual. O texto das opções e ações deve ser compreensível sem depender dos ícones.

> **Uso obrigatório:** preservar o shell existente do Canvas (logo, barra, botão de fechar, voltar, CTA inferior e espaçamento mobile) e aplicar as telas dentro dele. Não criar shell ou checkout paralelo.

Formato de referência: 554px × 846px. Representação textual mobile-first. A barra usa “Etapa X de 6” para etapas internas; boas-vindas fica fora da contagem. Não usar percentuais em ramificações.

## 1. Boas-vindas — carrossel

```text
+-------------------------------------------------------------+
| TELA 1: BOAS-VINDAS (554px x 846px)                        |
+-------------------------------------------------------------+
| [applin]                                      [Fechar]      |
|                                                             |
|                  [Ilustração abstrata]                     |
| Comece do seu jeito                                         |
| Envie seu currículo atual e receba seus materiais           |
| revisados e organizados com IA.                             |
|                         ● ○ ○ ○ ○                           |
| +---------------------------------------------------------+ |
| | [ COMEÇAR MEU CURRÍCULO ]                               | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
```

Slides:
- **Slide 1:** “Comece do seu jeito” — “Envie seu currículo atual e receba seus materiais profissionais revisados e organizados com IA.”
- **Slides 2–5:** “Seus dados protegidos” / “Seu currículo não fica público e é usado somente para preparar seus materiais”; “Você continua no controle” / “Confira, corrija ou complete suas informações antes de continuar”; “Feito para sua vaga” / “Adicione uma vaga para personalizar sua candidatura ou pule essa etapa”; “Pagamento único” / “Escolha seu kit, pague uma vez e receba seus materiais por e-mail. Sem assinatura.”

O CTA é fixo; o carrossel não avança automaticamente e aceita gesto, indicadores e navegação acessível. Exibir somente no primeiro acesso, não ao retomar sessão, pedido ou kit.

## 2. Captura de E-mail — Etapa 1 de 6

```text
+-------------------------------------------------------------+
| TELA 2: CAPTURA DE E-MAIL (554px x 846px)                  |
| [applin]       [===========                     ]   [X]     |
| <- Voltar                                                   |
|                                                             |
| Para qual e-mail devemos enviar?                            |
| Informe seu melhor e-mail para receber sua análise e seus  |
| materiais.                                                  |
|                                                             |
| Seu e-mail                                                  |
| [ seu@email.com__________________________________________ ] |
|                                                             |
| Usado apenas para enviar e recuperar sua análise.           |
| Nenhuma conta será criada.                                  |
|                                                             |
| +---------------------------------------------------------+ |
| | [ CONTINUAR ]                                           | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
```

## 3. Situação profissional — Etapa 2 de 6

```text
+-------------------------------------------------------------+
| TELA 3: SITUAÇÃO PROFISSIONAL (554px x 846px)               |
| [applin]       [===================             ]   [X]     |
| <- Voltar                                                   |
|                                                             |
| Qual é a sua situação hoje?                                 |
|                                                             |
| +---------------------------------------------------------+ |
| | [Ícone Crescimento] Estou trabalhando e quero mudar     | |
| +---------------------------------------------------------+ |
| | [Ícone Lupa]        Estou sem trabalho                  | |
| +---------------------------------------------------------+ |
| | [Ícone Aperto Mão]  Quero voltar ao mercado             | |
| +---------------------------------------------------------+ |
| | [Ícone Foguete]     Estou procurando meu primeiro emp.  | |
| +---------------------------------------------------------+ |
|                                                             |
| +---------------------------------------------------------+ |
| | [ CONTINUAR ]                                           | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
```

## 4. Tipo de experiência — Etapa 3 de 6

```text
+-------------------------------------------------------------+
| TELA 4: TIPO DE EXPERIÊNCIA (554px x 846px)                 |
| [applin]       [========================        ]   [X]     |
| <- Voltar                                                   |
|                                                             |
| Que tipo de experiência profissional você já teve?          |
| Experiências formais e informais também contam.             |
|                                                             |
| +---------------------------------------------------------+ |
| | [Ícone Selo]        Com carteira assinada               | |
| +---------------------------------------------------------+ |
| | [Ícone Laptop]      Por conta própria                   | |
| +---------------------------------------------------------+ |
| | [Ícone Ferramentas] Fazendo bicos/serviços              | |
| +---------------------------------------------------------+ |
| | [Ícone Formas]      Um pouco de cada                    | |
| +---------------------------------------------------------+ |
| | [Ícone Lâmpada]     Ainda não trabalhei nessa área      | |
| +---------------------------------------------------------+ |
| | [ CONTINUAR ]                                           | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
```

## 5. Profissão desejada — Etapa 4 de 6

```text
+-------------------------------------------------------------+
| TELA 5: PROFISSÃO DESEJADA (554px x 846px)                  |
| [applin]       [=============================   ]   [X]     |
| <- Voltar                                                   |
|                                                             |
| Que trabalho você quer conseguir?                           |
| Escolha uma profissão ou digite o trabalho que procura.     |
|                                                             |
| [ 🔎 Buscar profissão_____________________________________ ] |
|                                                             |
| Sugestões:                                                  |
| [Serviços gerais]      [Vendedor(a)]     [Auxiliar produção] |
| [Motorista]            [Eletricista]     [Aux. administrativo]|
| [Atendente]            [Outro]                              |
|                                                             |
| +---------------------------------------------------------+ |
| | [ CONTINUAR ]                                           | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
```

## 6. Vaga opcional — Etapa 5 de 6

```text
+-------------------------------------------------------------+
| TELA 6: ADICIONAR VAGA (554px x 846px)                     |
| [applin]       [================================== ]   [X]     |
| <- Voltar                                                   |
|                                                             |
| Agora, adicione a vaga desejada                             |
| Cole a descrição completa da vaga desejada.                 |
|                                                             |
| [ Cole aqui a descrição completa da vaga, incluindo         ] |
| [ responsabilidades e requisitos.                           ] |
| [___________________________________________________________] |
|                                                             |
| Informar a vaga ajuda a adaptar melhor seu currículo aos    |
| requisitos.                                                  |
|                                                             |
|                     [ pular esta etapa ]                    |
|                                                             |
| +---------------------------------------------------------+ |
| | [ CONTINUAR ]                                           | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
```

## 7. Envio do currículo — Etapa 6 de 6 (obrigatório)

```text
+-------------------------------------------------------------+
| TELA 7: ENVIAR CURRÍCULO (554px x 846px)                   |
| [applin]       [====================================]   [X]     |
| <- Voltar                                                   |
|                                                             |
| Comece enviando seu currículo atual                         |
| Mesmo desatualizado, ele será a base da nova versão.        |
|                                                             |
| +---------------------------------------------------------+ |
| |                    [ Nuvem/Upload ]                     | |
| |               Envie seu currículo                       | |
| |                 Clique para selecionar                  | |
| |                 .pdf  .doc  .docx  .jpg  .png           | |
| +---------------------------------------------------------+ |
|                                                             |
| Seu currículo é usado para preparar sua análise e seus      |
| materiais.                                                   |
|                                                             |
| +---------------------------------------------------------+ |
| | [ ENVIAR CURRÍCULO ]                                   | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
```

## 8. Currículo submetido (Ações pós-upload)

Esta não é uma nova etapa visual. É o estado pós-envio da Tela 7: mantém o mesmo header, barra, heading, posição do CTA e shell; apenas troca a área de upload pelo preview e exibe as duas ações.

```text
+-------------------------------------------------------------+
| TELA 8: CURRÍCULO SUBMETIDO (554px x 846px)                 |
| [applin]       [====================================]   [X]     |
| <- Voltar                                                   |
|                                                             |
| Comece enviando seu currículo atual                         |
| Mesmo desatualizado, ele será a base da nova versão.        |
|                                                             |
| +---------------------------------------------------------+ |
| | [Preview do Documento: curriculo_submetido.pdf]         | |
| +---------------------------------------------------------+ |
|                                                             |
| +---------------------------------------------------------+ |
| | [ VER PLANOS ]                                          | |
| +---------------------------------------------------------+ |
|                                                             |
| [ Analisar meu currículo antes ]                            |
+-------------------------------------------------------------+
```

## 9. Processamento da análise

```text
+-------------------------------------------------------------+
| TELA 9: PROCESSANDO IA (554px x 846px)                      |
| [applin]                                                [X]     |
|                                                             |
| Analisando com IA                                           |
| Nossa inteligência artificial está processando...           |
|                                                             |
| [✓] Processando seu currículo...                            |
| [🏃] Identificando experiências...                          |
| [ ] Organizando competências...                              |
| [ ] Preparando recomendações...                              |
|                                                             |
| Dica: Quanto mais completo seu currículo, melhor a análise. |
|                                                             |
| +---------------------------------------------------------+ |
| | [ Analisando... ] (Desabilitado)                         | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
```

Quando a vaga tiver sido informada, os estados podem mencionar a descrição da vaga, seus requisitos e a comparação com o currículo. Quando a vaga for pulada, usar somente os estados de análise geral mostrados acima.

## 10. Currículo analisado (Feedback IA)

```text
+-------------------------------------------------------------+
| TELA 10: CURRÍCULO ANALISADO (554px x 846px)                |
| [applin]                                                [X]     |
|                                                             |
| Currículo analisado ✓                                       |
| Seu currículo já apresenta bons resultados.                 |
|                                                             |
|   Nota do currículo: 8,9 / 10                               |
|   Avaliação do currículo, não garantia de entrevista.       |
|                                                             |
| +-- [ Destaques Encontrados ] ----------------------------+ |
| | [Card Verde] Redução de trabalho manual (70%-80%).      | |
| +---------------------------------------------------------+ |
| +-- [ Podemos Melhorar ] ---------------------------------+ |
| | [Card Vermelho] Certificações sem data. Resumo em inglês.| |
| +---------------------------------------------------------+ |
|                                                             |
| +---------------------------------------------------------+ |
| | [ VER PLANOS ]                                          | |
| +---------------------------------------------------------+ |
|                                                             |
| [ Revisar dados do currículo ]                             |
+-------------------------------------------------------------+
```

## 11. Edição de dados estruturados

```text
+-------------------------------------------------------------+
| TELA 11: REVISAR DADOS DO CURRÍCULO (554px x 846px)         |
| [applin]                                                [X]     |
|                                                             |
| Nome completo          [ Genildo B.                       ] |
| Cidade e estado        [ São Paulo - SP                   ] |
| Telefone               [ (11) 99999-9999                  ] |
| LinkedIn               [ linkedin.com/in/genildo          ] |
|                                                             |
| Experiência profissional                   [+ Adicionar]    |
| [ Cargo / Empresa / Período / Descrição           [Editar] ]|
|                                                             |
| Formação                                   [+ Adicionar]    |
| [ Curso / Instituição / Período                   [Editar] ]|
|                                                             |
| Habilidades                                                 |
| [ n8n (x) ] [ AWS (x) ] [ REST (x) ] [ Adicionar tag... ]   |
|                                                             |
| +---------------------------------------------------------+ |
| | [ CONTINUAR ]                                           | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
```

## 12. Escolha de planos (Tiers)

```text
+-------------------------------------------------------------+
| TELA 12: ESCOLHA DE PLANO (554px x 846px)                   |
| [applin]                                                [X]     |
| E-mail confirmado: usuario@email.com                        |
|                                                             |
| Tudo pronto. Como você quer receber seu currículo?          |
| Confira sua análise antes de escolher.                      |
| Pagamento único - Sem assinatura - Garantia de 7 dias*      |
|                                                             |
| +-- [ Currículo Pro ] --------------------------- R$ 19,00 -+ |
| | Currículo revisado IA, PDF+Word, Histórico no app.       | |
| +---------------------------------------------------------+ |
| +-- [ Candidatura para a Vaga ] (RECOMENDADO) ---- R$ 37,00 -+ |
| | Tudo do Pro + Adaptação para vaga, Carta de Apresentação, | |
| | Mensagens prontas para WhatsApp e e-mail do Recrutador.   | |
| +---------------------------------------------------------+ |
| +-- [ Candidatura + Entrevista ] ---------------- R$ 67,00 -+ |
| | Tudo da Candidatura + Prep de Entrevistas (Perguntas,    | |
| | Respostas Sugeridas, Pitch Pessoal de 30s/60s).          | |
| +---------------------------------------------------------+ |
|                                                             |
|  Tudo o que você precisa para se candidatar                 |
|  sem pagar redator, consultor ou perder horas no Word       |
|  +-------------------------------------------------------+  |
|  | [ Ilustração ]  SEU KIT APPLIN                        |  |
|  | [CV simplificado]                                     |  |
|  |                 [✓] Currículo profissional            |  |
|  |                 [✓] Versão adaptada à vaga            |  |
|  |                 [✓] Relatório e palavras-chave        |  |
|  |                 [✓] WhatsApp, e-mail e carta          |  |
|  |                 [✓] Tudo salvo no aplicativo          |  |
|  +-------------------------------------------------------+  |
|  Acesso liberado no app e enviado ao seu e-mail             |
|  Você pode baixar seus materiais novamente quando precisar. |
|                                                             |
| +---------------------------------------------------------+ |
| | [ DESBLOQUEAR CURRÍCULO COMPLETO ]                      | |
| +---------------------------------------------------------+ |
|                                                             |
| - - - - - - - - - - - Rolagem de Tela - - - - - - - - - - - |
|                                                             |
|  AGORA                                                      |
|  Tenha um currículo profissional                            |
|  * Conteúdo revisado e organizado com IA                    |
|  * 3 modelos profissionais compatíveis com sistemas que     |
|    filtram currículos (ATS)                                  |
|  * Arquivos em PDF e DOCX editável                          |
|  * Edição e histórico dentro do app                         |
|                                                             |
|  PARA ESTA VAGA                                             |
|  Candidate-se com mais confiança                            |
|  * Currículo adaptado para a oportunidade escolhida         |
|  * Relatório de compatibilidade e palavras-chave            |
|  * Pontos fortes e pontos que merecem atenção               |
|  * Mensagem pronta para enviar pelo WhatsApp                |
|  * Assunto e texto de e-mail para o recrutador              |
|  * Carta de apresentação personalizada                      |
|                                                             |
|  DEPOIS DA COMPRA                                           |
|  Acesse tudo quando precisar                                |
|  * Link de acesso enviado para o seu e-mail                 |
|  * Todos os materiais organizados em uma candidatura        |
|  * Downloads posteriores sem nova cobrança                  |
|  * Acesso pelo celular, tablet ou computador                |
+-------------------------------------------------------------+
```

`*` A garantia de 7 dias só deve ser exibida quando essa política estiver válida.

## 13. Acompanhamento do Checkout Pro

```text
+-------------------------------------------------------------+
| TELA 13: AGUARDANDO PAGAMENTO (554px x 846px)               |
|                                                             |
| Finalize o pagamento na aba do Mercado Pago                 |
| Esta página será atualizada automaticamente quando o         |
| pagamento for confirmado.                                   |
|                                                             |
| Status: Aguardando pagamento...                             |
|                                                             |
| +---------------------------------------------------------+ |
| | [ ABRIR CHECKOUT NOVAMENTE ]                            | |
| +---------------------------------------------------------+ |
|                                                             |
|          [ Escolher outro plano ]     [ Preciso de ajuda ]  |
+-------------------------------------------------------------+
```

## 14. Confirmação de pagamento

```text
+-------------------------------------------------------------+
| TELA 14: PAGAMENTO APROVADO (554px x 846px)                 |
|                                                             |
| Pagamento aprovado!                                         |
| Recebemos seu pagamento. Vamos gerar os materiais do seu    |
| Kit de Candidatura.                                         |
|                                                             |
| Você receberá a confirmação e o acesso por e-mail.          |
|                                                             |
| +---------------------------------------------------------+ |
| | [ ACOMPANHAR MEU KIT ]                                  | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
```

## 15. Geração e entrega

```text
+-------------------------------------------------------------+
| TELA 15: PREPARAÇÃO DO KIT (554px x 846px)                 |
|                                                             |
| Seu kit está sendo preparado                                |
|                                                             |
| [✓] Pagamento aprovado                                      |
| [/] Gerando materiais adquiridos (Plano selecionado)        |
| [ ] Validando e salvando materiais                          |
| [ ] Enviando acesso por e-mail                              |
|                                                             |
| Alguns materiais podem ficar prontos antes dos outros.       |
|                                                             |
| +---------------------------------------------------------+ |
| | [ IR PARA ÁREA DE ACESSO ]                              | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
```

## Estados de erro e recuperação

Os estados de erro mapeados cobrem: tamanho/tipo do arquivo de upload inválido (permitindo re-upload); e-mail com sintaxe incorreta; sessão terminada por tempo; checkout bloqueado por pop-up; recusa de pagamento; e falha no envio do e-mail. Cada mensagem deve sempre apresentar uma instrução clara para recuperação imediata da etapa atual.

## Analytics — fora do escopo

Não criar nem alterar eventos de analytics nesta implementação. A lista abaixo é apenas um registro de sugestão futura, não um requisito:
`canvas_welcome_viewed`, `canvas_email_entered`, `canvas_status_selected`, `canvas_experience_selected`, `canvas_profession_selected`, `canvas_job_added`, `canvas_job_skipped`, `resume_uploaded`, `resume_analysis_started`, `resume_analysis_completed`, `resume_edit_started`, `plans_viewed`, `plan_selected`, `payment_approved`, `delivery_completed`.
