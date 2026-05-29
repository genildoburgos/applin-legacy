# Padrão Trello — Distribuição, Vendas e Validação do Applin

> Documento-fonte para agents organizarem e executarem atividades no Trello do Applin.
>
> Objetivo: transformar estratégia de distribuição, vendas e SEO em cards claros, executáveis, mensuráveis e fáceis de acompanhar.

---

## 1. Contexto do Produto

O Applin é um SaaS de geração e adaptação de currículos com IA.

A proposta central é:

> Adaptar o currículo do usuário para uma vaga específica, com foco em ATS, clareza, palavras-chave, revisão, edição e PDF profissional.

Fluxo principal do produto:

```text
Visitante
→ página de vendas
→ cadastro/login
→ informa currículo base
→ cola descrição da vaga
→ gera currículo adaptado
→ revisa/edita
→ baixa PDF
→ usa em candidatura real
→ compra créditos para novas vagas
```

Página principal atual:

```text
https://applin.com.br/curriculo-com-ia
```

Regra estratégica:

- `/curriculo-com-ia` é a página principal de vendas.
- `/` deve redirecionar para `/curriculo-com-ia`.
- Páginas de cauda longa são satélites de SEO e campanhas segmentadas.
- O objetivo inicial não é criar muitas features; é vender, distribuir e aprender com usuários reais.

---

## 2. Objetivo do Quadro Trello

Nome sugerido do quadro:

```text
Applin — Distribuição, Vendas e Validação
```

Objetivo do quadro:

```text
Organizar semanalmente ações de aquisição, ativação, conversão, prova social e SEO para levar usuários reais ao funil do Applin.
```

O Trello deve responder semanalmente:

- Qual canal trouxe visitantes?
- Qual canal trouxe cadastros?
- Qual canal gerou currículos?
- Quantos usuários baixaram PDF?
- Quantos usuários tentaram comprar créditos?
- Quantos compraram?
- Qual objeção apareceu?
- O que deve ser repetido, pausado ou melhorado?

---

## 3. Funil de Referência

Todo card deve se conectar a uma etapa do funil.

```text
Aquisição
→ Ativação
→ Geração
→ Revisão
→ Download
→ Uso real
→ Compra
→ Recompra
```

Eventos e métricas recomendadas:

```text
visitou_site
criou_conta
clicou_gerar
confirmou_consumo_credito
geracao_iniciada
geracao_concluida
visualizou_preview
clicou_baixar_pdf
download_concluido
tentou_comprar_credito
compra_concluida
```

Métrica principal atual:

```text
Currículos gerados por semana
```

Métrica crítica de qualidade do funil:

```text
geração concluída → download concluído
```

---

## 4. Estrutura de Listas do Trello

Criar as listas nesta ordem:

```text
00 — Objetivos e Métricas
01 — Backlog Qualificado
02 — Esta Semana
03 — Em Execução
04 — Aguardando Retorno / Aprovação
05 — Publicado / Em Medição
06 — Aprendizados e Iterações
07 — Feito
```

### 00 — Objetivos e Métricas

Lista fixa para metas, links, dashboards, UTMs, rotina semanal e decisões estratégicas.

Exemplos de cards:

- Metas dos primeiros 30 dias
- North Star Metric
- Links principais do produto
- Padrão de UTM
- Dashboard de métricas
- Roteiro de revisão semanal

### 01 — Backlog Qualificado

Ideias aprovadas, mas ainda não priorizadas para a semana.

Exemplos:

- Criar página `/curriculo-ats-gupy`
- Criar página `/curriculo-programador-junior`
- Criar programa de indicação
- Testar microinfluenciadores
- Criar sequência de e-mails

### 02 — Esta Semana

Cards escolhidos para execução no ciclo atual.

Regra:

```text
Máximo de 8 a 12 cards por semana.
```

### 03 — Em Execução

Cards em andamento.

Regra:

```text
Máximo de 3 cards simultâneos.
```

### 04 — Aguardando Retorno / Aprovação

Cards que dependem de terceiros ou resposta externa.

Exemplos:

- Diretório enviado e aguardando aprovação
- Usuário convidado aguardando feedback
- Parceiro aguardando resposta
- Product Hunt aguardando revisão

### 05 — Publicado / Em Medição

Cards publicados que ainda precisam ser medidos.

Exemplos:

- Post LinkedIn publicado
- Vídeo Reels publicado
- Página SEO no ar
- Perfil em diretório aprovado
- Campanha em grupo divulgada

Regra:

```text
Um card só sai desta lista depois que tiver métrica ou aprendizado registrado.
```

### 06 — Aprendizados e Iterações

Cards com hipóteses validadas, invalidadas ou aprendizados importantes.

Exemplos:

- LinkedIn trouxe cadastros, mas poucos downloads
- WhatsApp trouxe respostas, mas pouca ativação
- Vídeo demo gerou cliques qualificados
- Usuários não entenderam o ATS Score

### 07 — Feito

Cards concluídos com evidência.

Um card só vai para Feito se tiver:

- entrega realizada;
- link, print, publicação ou evidência;
- métrica ou aprendizado quando aplicável.

---

## 5. Labels Padrão

Usar poucas labels para evitar bagunça.

### Prioridade

```text
P0 — Crítico
P1 — Alta prioridade
P2 — Próximo ciclo
P3 — Ideia futura
```

### Canal

```text
Canal: LinkedIn
Canal: TikTok/Reels
Canal: Instagram
Canal: WhatsApp
Canal: Reddit
Canal: Comunidades
Canal: Diretórios
Canal: SEO
Canal: Blog
Canal: Parcerias
Canal: Produto
```

### Funil

```text
Funil: Aquisição
Funil: Ativação
Funil: Geração
Funil: Download
Funil: Conversão
Funil: Retenção
Funil: Prova Social
```

### Tipo de Trabalho

```text
Conteúdo
Página/Landing
SEO
Vendas Diretas
Métricas
Copywriting
Design
Produto/UX
Experimento
Pesquisa
```

---

## 6. Template Padrão de Card

Todo card criado por agent deve seguir este padrão.

```md
# [Título do card]

## Objetivo
Explique por que este card existe e qual resultado ele deve gerar.

## Hipótese
Se fizermos [ação], esperamos [resultado], porque [motivo].

## Canal
LinkedIn / WhatsApp / Reddit / TikTok / SEO / Diretórios / Produto / Outro

## Etapa do Funil
Aquisição / Ativação / Geração / Download / Conversão / Retenção / Prova Social

## Entrega Esperada
Descreva exatamente o que precisa estar pronto.

## Checklist
- [ ] Tarefa 1
- [ ] Tarefa 2
- [ ] Tarefa 3

## Métrica de Sucesso
Exemplo:
- 30 cliques
- 5 cadastros
- 3 currículos gerados
- 2 downloads
- 1 compra

## Prazo
Data limite: DD/MM/AAAA

## Evidência de Conclusão
Adicionar link, print, arquivo, publicação, resposta recebida ou métrica.

## Aprendizado
Preencher após execução:
- O que funcionou?
- O que não funcionou?
- O que repetir?
- O que melhorar?
```

---

## 7. Template de Card — Conteúdo Orgânico

Usar para LinkedIn, TikTok, Reels, Instagram, Reddit e comunidades.

```md
# Criar e publicar conteúdo: [tema]

## Objetivo
Gerar tráfego qualificado para o Applin a partir de uma dor real do público.

## Hipótese
Se mostrarmos [dor específica] com demonstração clara do Applin, pessoas em busca de vaga terão mais chance de clicar, testar e gerar currículo.

## Canal
[LinkedIn / TikTok / Instagram / Reddit / WhatsApp / Comunidade]

## Etapa do Funil
Aquisição

## Entrega Esperada
Conteúdo publicado com CTA para a página principal ou página específica.

## Checklist
- [ ] Definir persona do conteúdo
- [ ] Definir dor principal
- [ ] Escrever hook inicial
- [ ] Mostrar problema
- [ ] Mostrar solução com Applin
- [ ] Incluir CTA claro
- [ ] Adicionar link com UTM
- [ ] Publicar
- [ ] Registrar métricas após 24h
- [ ] Registrar métricas após 7 dias

## Métrica de Sucesso
- Impressões:
- Cliques:
- Cadastros:
- Currículos gerados:
- Downloads:

## CTA Padrão
Gerar meu primeiro currículo grátis:
https://applin.com.br/curriculo-com-ia

## Evidência de Conclusão
Link do post ou print da publicação.

## Aprendizado
Preencher após medir.
```

---

## 8. Template de Card — Diretórios e Backlinks

Usar para Product Hunt, Futurepedia, There’s an AI for That, ToolPilot, BetaList, SaaSHub e similares.

```md
# Cadastrar Applin em [nome do diretório]

## Objetivo
Gerar presença externa, autoridade de domínio, backlink e tráfego qualificado.

## Hipótese
Se cadastrarmos o Applin em diretórios relevantes, aumentamos a chance de indexação, descoberta orgânica e tráfego inicial sem mídia paga.

## Canal
Diretórios

## Etapa do Funil
Aquisição

## Entrega Esperada
Perfil enviado, aprovado ou documentado como pendente/rejeitado.

## Checklist
- [ ] Verificar requisitos do diretório
- [ ] Preparar nome do produto
- [ ] Preparar descrição curta
- [ ] Preparar descrição média
- [ ] Preparar descrição longa
- [ ] Preparar logo/screenshot
- [ ] Inserir URL principal com UTM
- [ ] Enviar cadastro
- [ ] Registrar status
- [ ] Salvar link do perfil se aprovado

## Link Principal
https://applin.com.br/curriculo-com-ia

## UTM Recomendada
```text
?utm_source=[diretorio]&utm_medium=directory&utm_campaign=organic_distribution
```

## Métrica de Sucesso
- Perfil aprovado
- Backlink criado
- Cliques recebidos
- Cadastros vindos do diretório

## Evidência de Conclusão
Link do perfil ou print do envio.

## Aprendizado
Preencher após aprovação e medição.
```

---

## 9. Template de Card — Página de Cauda Longa SEO

Usar para páginas como:

- `/curriculo-ats-gupy`
- `/curriculo-programador-junior`
- `/curriculo-para-estagio`
- `/curriculo-transicao-de-carreira`
- `/adaptar-curriculo-para-vaga`

```md
# Criar página SEO: [tema da página]

## Objetivo
Capturar buscas específicas com alta intenção e direcionar o usuário para o funil principal do Applin.

## Hipótese
Se criarmos uma página focada em [dor específica], usuários que pesquisam esse problema terão mais chance de entender o valor do Applin e gerar o primeiro currículo.

## Canal
SEO

## Etapa do Funil
Aquisição / Ativação

## URL Sugerida
/[slug-da-pagina]

## Palavra-chave Principal
[ex: como fazer currículo passar na Gupy]

## Palavras-chave Secundárias
- [keyword 1]
- [keyword 2]
- [keyword 3]

## Estrutura da Página
- [ ] Hero com dor específica
- [ ] Explicação rápida do problema
- [ ] Erros comuns do usuário
- [ ] Como resolver manualmente
- [ ] Como o Applin ajuda
- [ ] Exemplo antes/depois, se possível
- [ ] FAQ curta
- [ ] CTA principal para gerar currículo grátis
- [ ] Link interno para `/curriculo-com-ia`

## CTA Principal
Gerar meu currículo grátis

## Link Interno Obrigatório
https://applin.com.br/curriculo-com-ia

## Checklist Técnico
- [ ] Title SEO definido
- [ ] Meta description definida
- [ ] H1 único
- [ ] H2s organizados
- [ ] URL curta e clara
- [ ] CTA acima da dobra
- [ ] CTA final
- [ ] Links internos
- [ ] Responsivo mobile
- [ ] Solicitar indexação no Google Search Console

## Métrica de Sucesso
- Página indexada
- Impressões no Search Console
- Cliques orgânicos
- Cadastros
- Currículos gerados

## Evidência de Conclusão
Link da página publicada.

## Aprendizado
Preencher após 7, 14 e 30 dias.
```

---

## 10. Template de Card — Outreach Direto

Usar para convite individual via WhatsApp, LinkedIn, faculdade, grupos ou rede pessoal.

```md
# Outreach direto para [persona/grupo]

## Objetivo
Conseguir usuários reais testando o Applin com uma vaga real.

## Hipótese
Se abordarmos pessoas que estão procurando vaga agora, teremos feedback mais útil do que testes por curiosidade.

## Canal
WhatsApp / LinkedIn / Comunidade / Faculdade

## Etapa do Funil
Aquisição / Ativação

## Persona
[Estagiário / Dev Júnior / Transição de carreira / Candidato em busca ativa]

## Checklist
- [ ] Montar lista de pessoas
- [ ] Validar se estão buscando vaga real
- [ ] Enviar mensagem individual
- [ ] Pedir uso com vaga real
- [ ] Fazer follow-up em 24h
- [ ] Registrar resposta
- [ ] Registrar cadastro
- [ ] Registrar geração
- [ ] Registrar download
- [ ] Coletar feedback

## Métrica de Sucesso
- Mensagens enviadas:
- Respostas:
- Cadastros:
- Currículos gerados:
- Downloads:
- Intenções de pagamento:

## Mensagem Base
```text
Estou validando o Applin, uma ferramenta que adapta seu currículo para uma vaga específica usando IA.

A ideia é simples: você envia seu currículo atual, cola a descrição de uma vaga real e recebe uma versão mais alinhada para ATS, com opção de revisar, editar e baixar em PDF.

Estou buscando feedback principalmente de quem está se candidatando agora.

O primeiro currículo é grátis:
https://applin.com.br/curriculo-com-ia
```

## Evidência de Conclusão
Print ou resumo das respostas.

## Aprendizado
Preencher após conversas.
```

---

## 11. Template de Card — Vídeo Demo

```md
# Gravar vídeo demo do Applin

## Objetivo
Mostrar visualmente como o produto funciona e reduzir dúvidas antes do cadastro.

## Hipótese
Se o usuário vê o fluxo funcionando em poucos segundos, ele entende melhor o valor e tem mais chance de testar.

## Canal
Landing / LinkedIn / TikTok / Instagram / Diretórios

## Etapa do Funil
Aquisição / Ativação

## Entrega Esperada
Vídeo curto e/ou longo mostrando o fluxo real do Applin.

## Checklist
- [ ] Definir roteiro
- [ ] Escolher vaga exemplo
- [ ] Escolher currículo exemplo sem dados sensíveis
- [ ] Gravar tela
- [ ] Mostrar entrada da vaga
- [ ] Mostrar geração
- [ ] Mostrar revisão/preview
- [ ] Mostrar download PDF
- [ ] Finalizar com CTA
- [ ] Exportar versão curta 30s
- [ ] Exportar versão longa 2-3min
- [ ] Publicar nos canais definidos

## Roteiro Base
```text
1. Seu currículo pode estar sendo descartado antes do RH ler.
2. No Applin, você cola a descrição da vaga.
3. Envia seu currículo atual.
4. A IA gera uma versão adaptada para aquela vaga.
5. Você revisa, edita e baixa em PDF.
6. O primeiro currículo é grátis.
```

## Métrica de Sucesso
- Visualizações:
- Cliques:
- Cadastros:
- Currículos gerados:

## Evidência de Conclusão
Link do vídeo publicado.
```

---

## 12. Template de Card — Ajuste de Landing Principal

```md
# Melhorar página principal /curriculo-com-ia

## Objetivo
Aumentar conversão da página principal de vendas para cadastro e geração de currículo.

## Hipótese
Se a página comunicar melhor currículo por vaga + ATS Score + PDF + primeiro teste grátis, visitantes terão mais clareza e maior chance de iniciar o fluxo.

## Canal
Página principal

## Etapa do Funil
Ativação / Conversão

## URL
https://applin.com.br/curriculo-com-ia

## Checklist
- [ ] Revisar headline principal
- [ ] Reforçar promessa: currículo adaptado para cada vaga
- [ ] Reforçar ATS Score e análise
- [ ] Reforçar que o primeiro currículo é grátis
- [ ] Garantir CTA acima da dobra
- [ ] Garantir CTA após seções principais
- [ ] Remover prova social fictícia ou fraca
- [ ] Adicionar depoimentos reais quando existirem
- [ ] Testar mobile
- [ ] Medir conversão antes/depois

## Métrica de Sucesso
- Visitantes:
- Cliques no CTA:
- Cadastros:
- Currículos gerados:

## Evidência de Conclusão
Link, print ou deploy.

## Aprendizado
Preencher após medir.
```

---

## 13. Padrão de UTM

Todo link divulgado deve ter UTM quando possível.

Formato:

```text
https://applin.com.br/curriculo-com-ia?utm_source=[origem]&utm_medium=[meio]&utm_campaign=[campanha]
```

Exemplos:

```text
https://applin.com.br/curriculo-com-ia?utm_source=linkedin&utm_medium=social&utm_campaign=lancamento_organico
```

```text
https://applin.com.br/curriculo-com-ia?utm_source=whatsapp&utm_medium=outreach&utm_campaign=validacao_primeiros_usuarios
```

```text
https://applin.com.br/curriculo-com-ia?utm_source=futurepedia&utm_medium=directory&utm_campaign=organic_distribution
```

Padrões recomendados:

```text
utm_campaign=lancamento_organico
utm_campaign=validacao_primeiros_usuarios
utm_campaign=organic_distribution
utm_campaign=seo_long_tail
utm_campaign=video_demo
```

---

## 14. Definition of Ready

Um card só pode ir para `Esta Semana` se tiver:

- objetivo claro;
- canal definido;
- etapa do funil definida;
- entrega esperada;
- checklist mínimo;
- métrica de sucesso;
- prazo ou critério de corte.

Se não tiver isso, fica em `Backlog Qualificado`.

---

## 15. Definition of Done

Um card só pode ir para `Feito` se tiver:

- entrega realizada;
- evidência adicionada;
- métrica registrada quando aplicável;
- aprendizado preenchido quando aplicável;
- próximo passo claro, se houver.

Não considerar como feito apenas porque foi publicado.

Publicou → vai para `Publicado / Em Medição`.

Mediu e registrou aprendizado → pode ir para `Feito`.

---

## 16. Rotina Semanal

### Segunda-feira — Planejamento

Checklist:

- [ ] Revisar métricas da semana anterior
- [ ] Escolher 8 a 12 cards para `Esta Semana`
- [ ] Definir meta semanal
- [ ] Confirmar prioridades P0/P1
- [ ] Cortar cards que não ajudam distribuição ou venda agora

### Quarta-feira — Checagem Rápida

Checklist:

- [ ] Verificar cards parados
- [ ] Mover publicados para `Publicado / Em Medição`
- [ ] Resolver bloqueios
- [ ] Evitar perfeccionismo em conteúdo e páginas

### Sexta-feira — Revisão de Resultados

Checklist:

- [ ] Registrar visitantes por canal
- [ ] Registrar cadastros
- [ ] Registrar currículos gerados
- [ ] Registrar downloads
- [ ] Registrar compras ou intenções de compra
- [ ] Registrar feedbacks qualitativos
- [ ] Mover aprendizados para lista 06
- [ ] Definir o que repetir na próxima semana

---

## 17. Priorização Inicial Recomendada

Ordem recomendada para os primeiros cards:

```text
1. Fortalecer e divulgar /curriculo-com-ia
2. Criar vídeo demo curto
3. Criar pitch comercial base
4. Fazer outreach para 30 pessoas com dor real
5. Criar perfis sociais oficiais
6. Cadastrar em diretórios prioritários
7. Publicar 3 conteúdos LinkedIn
8. Publicar 3 vídeos curtos
9. Criar primeira página de cauda longa: /curriculo-ats-gupy
10. Coletar primeiros depoimentos reais
```

---

## 18. Cards Iniciais Prontos

### Card 1 — Fortalecer página principal `/curriculo-com-ia`

```md
# Fortalecer página principal /curriculo-com-ia

## Objetivo
Usar a página principal como destino padrão de divulgação e medir sua capacidade de converter visitantes em cadastros e gerações.

## Hipótese
Se concentrarmos a divulgação inicial em uma página principal forte, o SEO e a mensuração ficam mais organizados.

## Canal
Landing principal

## Etapa do Funil
Aquisição / Ativação

## Checklist
- [ ] Confirmar redirect de `/` para `/curriculo-com-ia`
- [ ] Usar `/curriculo-com-ia` nas bios oficiais
- [ ] Usar `/curriculo-com-ia` nos diretórios
- [ ] Usar `/curriculo-com-ia` nos primeiros posts
- [ ] Criar UTMs por canal
- [ ] Medir visitantes, cadastros e gerações

## Métrica de Sucesso
- 100 visitantes
- 10 cadastros
- 5 currículos gerados

## Evidência de Conclusão
Links e prints dos canais atualizados.
```

### Card 2 — Criar vídeo demo curto

```md
# Criar vídeo demo curto do Applin

## Objetivo
Mostrar rapidamente como o Applin transforma currículo + vaga em um currículo adaptado.

## Hipótese
Se o usuário vê o produto funcionando, entende melhor o valor e tem mais chance de testar.

## Canal
LinkedIn / Instagram / TikTok / Landing

## Etapa do Funil
Aquisição / Ativação

## Checklist
- [ ] Escrever roteiro de 30 segundos
- [ ] Gravar tela do fluxo
- [ ] Mostrar vaga exemplo
- [ ] Mostrar currículo gerado
- [ ] Mostrar botão de baixar PDF
- [ ] Inserir CTA final
- [ ] Publicar em pelo menos 2 canais

## Métrica de Sucesso
- 100 visualizações
- 10 cliques
- 3 cadastros

## Evidência de Conclusão
Link do vídeo publicado.
```

### Card 3 — Outreach para 30 pessoas com vaga real

```md
# Outreach para 30 pessoas em busca de vaga

## Objetivo
Conseguir os primeiros usuários reais testando o Applin com vagas reais.

## Hipótese
Pessoas em busca ativa de vaga geram feedback mais útil e têm maior chance de baixar e pagar.

## Canal
WhatsApp / LinkedIn / Rede pessoal

## Etapa do Funil
Aquisição / Ativação / Download

## Checklist
- [ ] Listar 30 pessoas
- [ ] Priorizar quem está buscando estágio, júnior ou recolocação
- [ ] Enviar mensagem individual
- [ ] Pedir que usem uma vaga real
- [ ] Fazer follow-up
- [ ] Registrar feedback
- [ ] Registrar geração/download

## Métrica de Sucesso
- 30 mensagens enviadas
- 15 respostas
- 8 cadastros
- 5 currículos gerados
- 3 downloads
- 1 intenção de compra

## Evidência de Conclusão
Resumo das respostas e métricas.
```

### Card 4 — Cadastrar Applin nos diretórios prioritários

```md
# Cadastrar Applin nos diretórios prioritários

## Objetivo
Gerar presença externa, backlinks e tráfego qualificado.

## Hipótese
Diretórios de IA e startups ajudam o domínio a ganhar autoridade e podem gerar os primeiros visitantes orgânicos.

## Canal
Diretórios

## Etapa do Funil
Aquisição

## Checklist
- [ ] Product Hunt
- [ ] Futurepedia
- [ ] There’s an AI for That
- [ ] ToolPilot.ai
- [ ] BetaList
- [ ] SaaSHub
- [ ] Registrar status de cada envio
- [ ] Salvar links aprovados

## Métrica de Sucesso
- 5 envios realizados
- 2 perfis aprovados
- 2 backlinks criados

## Evidência de Conclusão
Links dos perfis ou prints dos envios.
```

### Card 5 — Criar primeira página de cauda longa `/curriculo-ats-gupy`

```md
# Criar página SEO /curriculo-ats-gupy

## Objetivo
Capturar usuários pesquisando como passar por filtros ATS/Gupy e levar para o funil do Applin.

## Hipótese
Quem pesquisa sobre Gupy e ATS já sente a dor de rejeição automática e pode ter alta intenção de testar o Applin.

## Canal
SEO

## Etapa do Funil
Aquisição / Ativação

## Checklist
- [ ] Definir keyword principal
- [ ] Criar estrutura da página
- [ ] Explicar o problema dos filtros ATS
- [ ] Explicar erros comuns em currículos genéricos
- [ ] Mostrar como adaptar currículo para uma vaga
- [ ] Inserir CTA para gerar currículo grátis
- [ ] Linkar para `/curriculo-com-ia`
- [ ] Publicar
- [ ] Solicitar indexação

## Métrica de Sucesso
- Página publicada
- Página indexada
- Primeiros cliques no Search Console
- Cadastros vindos da página

## Evidência de Conclusão
Link da página publicada.
```

---

## 19. Regras para Agents

Agents devem seguir estas regras ao criar, editar ou priorizar cards:

1. Não criar cards genéricos sem métrica.
2. Não criar muitas tarefas simultâneas.
3. Priorizar distribuição e venda antes de novas features.
4. Sempre conectar card a uma etapa do funil.
5. Sempre indicar evidência de conclusão.
6. Conteúdo publicado não é automaticamente card feito.
7. SEO de cauda longa não substitui a página principal.
8. A página `/curriculo-com-ia` é o destino principal de divulgação geral.
9. Páginas específicas devem servir a dores específicas.
10. Toda decisão deve favorecer aprendizado rápido com usuário real.

---

## 20. Critério de Sucesso dos Próximos 14 Dias

Meta sugerida:

```text
30 convites diretos
6 conteúdos publicados
5 diretórios enviados
1 vídeo demo publicado
1 landing principal fortalecida
15 usuários reais testando
8 currículos gerados
5 downloads
1 venda ou intenção clara de compra
```

Se a meta não for atingida, o aprendizado ainda deve ser registrado:

- faltou tráfego?
- faltou cadastro?
- faltou geração?
- faltou download?
- faltou confiança?
- faltou intenção de pagamento?

---

## 21. Decisão Estratégica Final

O Trello do Applin não deve ser apenas uma lista de tarefas.

Ele deve funcionar como um sistema semanal de crescimento:

```text
Criar hipótese
→ executar ação
→ publicar
→ medir
→ aprender
→ repetir ou ajustar
```

Foco atual:

```text
Distribuir o produto, gerar usuários reais, validar download, coletar prova social e buscar primeiras vendas.
```
