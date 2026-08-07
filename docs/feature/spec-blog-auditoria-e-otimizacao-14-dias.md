# Spec — Auditoria e Otimização do Blog Applin em 14 Dias

## 1. Contexto

O blog do Applin está em fase inicial de descoberta orgânica. Os dados exportados do Google Search Console mostram:

- 1.193 impressões;
- 6 cliques;
- CTR geral aproximado de 0,50%;
- Brasil concentrando 941 impressões e todos os 6 cliques;
- mobile com posição média de 16,16, melhor que desktop, com 32,43;
- duas páginas concentrando 692 impressões e 4 cliques:
  - `/blog/como-colocar-trabalho-informal-no-curriculo`;
  - `/blog/como-colocar-trabalho-autonomo-no-curriculo`;
- `/blog/curriculo-para-servicos-gerais` com 62 impressões e posição média 15,76, mas ainda sem cliques.

O AdSense também classificou o domínio como “conteúdo de baixo valor”. Essa classificação não deve ser tratada como penalidade de SEO, mas como um sinal para revisar diferenciação editorial, experiência própria, repetição estrutural, densidade comercial e maturidade do blog.

## 2. Objetivo

Realizar uma auditoria completa do blog e executar otimizações cirúrgicas durante 14 dias para:

1. fortalecer as páginas que já demonstraram demanda;
2. aumentar a chance de três páginas alcançarem a primeira página do Google;
3. melhorar CTR sem alterar URLs ou intenção principal;
4. reforçar originalidade, utilidade e experiência própria;
5. reduzir riscos de conteúdo repetitivo, superficial ou excessivamente comercial;
6. produzir um diagnóstico técnico e editorial reutilizável para os próximos ciclos.

## 3. Princípios do trabalho

- Não editar os 19 artigos em massa.
- Não alterar URLs publicadas.
- Não atualizar datas sem revisão real do conteúdo.
- Não aumentar textos apenas para atingir contagem de palavras.
- Não criar novos artigos que concorram diretamente com páginas já posicionadas.
- Não adicionar o mesmo CTA em todos os artigos por padrão.
- Preservar a intenção de busca validada pelo Search Console.
- Priorizar mudanças pequenas, rastreáveis e reversíveis.
- Distinguir claramente dados próprios, exemplos ilustrativos e referências externas.

---

# PARTE A — Plano de execução em 14 dias

## Prioridade 1 — Congelar alterações em massa e definir o grupo de teste

### Páginas do experimento

1. `/blog/como-colocar-trabalho-autonomo-no-curriculo`
2. `/blog/como-colocar-trabalho-informal-no-curriculo`
3. `/blog/curriculo-para-servicos-gerais`

### Motivo da seleção

- Trabalho autônomo: posição média 12,15 e 345 impressões.
- Trabalho informal: 347 impressões, 3 cliques e CTR de 0,86%.
- Serviços gerais: posição média 15,76 e oportunidade de gerar os primeiros cliques.

### Ações

- Registrar a linha de base de cada página antes de qualquer alteração.
- Salvar título, description, H1, introdução, subtítulos e número de links internos atuais.
- Registrar consultas principais e posição média.
- Não alterar outros artigos durante o período, exceto para adicionar links internos contextuais apontando para as três páginas selecionadas.

### Entregável

Criar uma seção “Baseline” no relatório:

`docs/blog-audit-2026-08.md`

---

## Prioridade 2 — Atualizações cirúrgicas nos três conteúdos

### 2.1 Trabalho autônomo

Arquivo esperado:

`apps/front/src/content/blog/self-employed-resume/pt.tsx`

Manifesto:

`apps/front/src/content/blog/self-employed-resume/manifest.ts`

#### Objetivo

Empurrar a página da posição média 12,15 para o top 10 e melhorar o CTR.

#### Alterações

- Preservar slug e intenção principal.
- Revisar o SEO title para aproximar “exemplos” da consulta principal.
- Revisar a meta description para prometer exemplos concretos, sem exageros.
- Adicionar um bloco inicial com exemplo copiável.
- Criar um subtítulo equivalente a:
  - “Como colocar no currículo que trabalhei por conta própria”.
- Criar uma seção curta:
  - “Exemplo de trabalho autônomo no currículo”.
- Cobrir explicitamente, sem repetição artificial:
  - trabalho autônomo;
  - trabalho por conta própria;
  - MEI no currículo;
  - prestador de serviço;
  - clientes e referências.
- Adicionar ao menos um exemplo por perfil tradicional, como eletricista, motorista, manutenção, vendas ou serviços gerais.
- Incluir um link contextual para trabalho informal e um para currículo simples.

### 2.2 Trabalho informal

Arquivo esperado:

`apps/front/src/content/blog/informal-work-resume/pt.tsx`

Manifesto:

`apps/front/src/content/blog/informal-work-resume/manifest.ts`

#### Objetivo

Preservar o bom sinal de clique e ampliar cobertura das variações já encontradas pelo Google.

#### Alterações

- Preservar slug e intenção principal.
- Adicionar exemplos copiáveis de:
  - bico no currículo;
  - experiência sem carteira assinada;
  - comércio familiar;
  - trabalho não registrado;
  - experiência não comprovada.
- Adicionar uma seção comparativa:
  - trabalho informal;
  - trabalho autônomo;
  - emprego formal.
- Explicar quando usar período aproximado e como informar isso com transparência.
- Reforçar a parte de referências e formas legítimas de comprovação.
- Não criar agora um artigo separado para “bicos no currículo”.
- Adicionar links contextuais para trabalho autônomo, lacuna profissional e currículo simples.

### 2.3 Serviços gerais

Arquivo esperado:

`apps/front/src/content/blog/general-services-resume/pt.tsx`

Manifesto:

`apps/front/src/content/blog/general-services-resume/manifest.ts`

#### Objetivo

Converter a posição média 15,76 nos primeiros cliques.

#### Alterações

- Revisar title e description com foco em intenção prática.
- Adicionar exemplos copiáveis de:
  - objetivo profissional;
  - resumo profissional;
  - experiência em limpeza;
  - conservação;
  - apoio operacional;
  - auxiliar de serviços gerais.
- Adicionar uma seção com frases que podem ser adaptadas, sem incentivar cópia enganosa.
- Incluir exemplos com e sem experiência formal.
- Usar linguagem simples e compatível com a persona.
- Adicionar link contextual para trabalho informal e currículo simples.

### Regras comuns às três páginas

- A primeira resposta útil deve aparecer antes do primeiro CTA comercial.
- Não inserir mais de um bloco comercial antes do FAQ.
- Não repetir a mesma explicação genérica sobre ATS em todos os conteúdos.
- Adicionar elementos que demonstrem experiência própria do Applin, quando houver base real:
  - padrões observados em currículos;
  - erros comuns de descrição;
  - exemplos antes/depois;
  - screenshots do produto;
  - exemplos anonimizados.
- Não inventar números, resultados ou volume de currículos analisados.

---

## Prioridade 3 — Fortalecer links internos do cluster

### Objetivo

Consolidar o cluster “experiência informal e autônoma” e transferir contexto para as páginas com maior potencial.

### Páginas relacionadas a revisar

- currículo simples e profissional;
- lacuna no currículo;
- retorno ao mercado de trabalho;
- muita experiência no currículo;
- eletricista;
- motorista;
- serviços gerais;
- auxiliar administrativo.

### Ações

- Adicionar links dentro do texto, não apenas no componente de artigos relacionados.
- Usar âncoras naturais, como:
  - “trabalho autônomo no currículo”;
  - “trabalho informal no currículo”;
  - “currículo simples e profissional”;
  - “explicar uma lacuna profissional”;
  - “voltar ao mercado de trabalho”.
- Evitar repetir a mesma âncora várias vezes na mesma página.
- Garantir reciprocidade entre os principais artigos do cluster quando fizer sentido editorial.
- Validar que nenhum link aponta para rota inexistente, redirecionada ou canônica diferente.

### Critério

Cada uma das três páginas prioritárias deve receber pelo menos 3 links internos contextuais vindos de artigos relacionados.

---

## Prioridade 4 — Medir, comparar e decidir

### Janela de observação

14 dias após a publicação das alterações.

### Métricas principais

Por página:

- cliques;
- impressões;
- CTR;
- posição média;
- consultas novas;
- consultas que entraram no top 10, top 20 e top 30;
- distribuição mobile e desktop;
- país;
- eventos de CTA no PostHog/GA4, caso já instrumentados.

### Comparações

- 7 dias antes versus 7 dias depois, quando houver volume suficiente.
- Baseline anterior versus total dos 14 dias.
- Não concluir sucesso ou fracasso com menos de 50 impressões adicionais por página.

### Critérios de sucesso

#### Trabalho autônomo

- posição média aproximando-se ou entrando no top 10;
- CTR superior ao baseline de 0,29%;
- crescimento de impressões para consultas com “exemplo” e “por conta própria”.

#### Trabalho informal

- manutenção ou crescimento de cliques;
- CTR igual ou superior ao baseline de 0,86%;
- melhora de posição para consultas sobre bicos e trabalho sem registro.

#### Serviços gerais

- geração dos primeiros cliques;
- CTR acima de zero;
- melhora de posição para consultas sobre limpeza, objetivo e frases para currículo.

### Decisões após 14 dias

- Melhorou posição e CTR: manter e replicar o padrão em conteúdos semelhantes.
- Melhorou posição, mas CTR continuou baixo: testar title e description.
- Melhorou CTR, mas posição não avançou: fortalecer links internos e profundidade.
- Não houve mudança com volume suficiente: revisar intenção e concorrência da SERP.
- Houve queda relevante: comparar mudanças e reverter apenas o que não agregou valor.

---

# PARTE B — Auditoria completa do blog

## 1. Auditoria técnica de SEO

### Indexação e rastreamento

Verificar:

- `robots.txt`;
- sitemap do blog;
- presença das rotas PT, EN e ES;
- páginas publicadas presentes no sitemap;
- páginas draft ou inexistentes ausentes do sitemap;
- status HTTP 200 das páginas publicadas;
- ausência de loops e cadeias de redirecionamento;
- ausência de páginas órfãs;
- canonical correto;
- parâmetros de busca `?q=` não criando duplicação indexável;
- comportamento de páginas não encontradas.

### Internacionalização

Verificar:

- `hreflang` consistente entre PT, EN e ES;
- URLs recíprocas entre traduções existentes;
- ausência de hreflang apontando para tradução inexistente;
- idioma correto no HTML;
- canonical próprio em cada idioma;
- traduções não sendo apenas versões literais sem adaptação local.

### Dados estruturados

Validar:

- `BlogPosting`;
- `BreadcrumbList`;
- `FAQPage`, somente quando o FAQ estiver visível;
- autor como `Person` quando aplicável;
- publisher como organização Applin;
- datas de publicação, atualização e revisão;
- imagem do artigo;
- ausência de alegações editoriais não comprovadas.

### Performance e imagens

Verificar:

- uso de `next/image` nas capas;
- dimensões reservadas;
- WebP ou formato equivalente;
- `priority` apenas acima da dobra;
- `sizes` responsivo;
- peso das imagens horizontais e quadradas;
- LCP, CLS e INP no mobile;
- impacto do header cliente e da busca no bundle inicial;
- quantidade de JavaScript carregada nas páginas de artigo.

### Navegação

Verificar:

- header do blog;
- busca;
- categorias;
- breadcrumbs;
- sumário;
- artigos relacionados;
- links para páginas institucionais;
- acessibilidade via teclado;
- experiência mobile.

---

## 2. Auditoria editorial e de valor

### Originalidade

Para cada artigo, avaliar:

- existe informação que não seja apenas compilação de terceiros?
- há exemplos próprios ou específicos?
- há orientação prática imediatamente utilizável?
- há diferenciação clara em relação aos demais artigos?
- a introdução responde diretamente à consulta?
- o conteúdo demonstra experiência do produto ou do autor?

### Repetição

Mapear repetições em:

- introduções;
- explicações de ATS;
- estruturas de subtítulos;
- FAQs;
- conclusões;
- CTAs;
- exemplos;
- imagens;
- blocos de “como o Applin ajuda”.

Classificar cada repetição como:

- necessária e útil;
- reutilização aceitável de componente;
- texto editorial duplicado que deve ser reescrito.

### Profundidade útil

Verificar se os conteúdos possuem:

- resposta rápida;
- exemplos concretos;
- erros a evitar;
- instruções passo a passo;
- critérios para adaptar exemplos;
- fontes para afirmações factuais;
- limites e ressalvas;
- linguagem adequada à persona.

### Confiança editorial

Verificar:

- autoria identificada;
- bio do autor;
- LinkedIn ou perfil verificável;
- fontes acessíveis;
- data de revisão real;
- transparência sobre uso de IA;
- ausência de “verificado por especialistas” sem revisor identificado;
- páginas de privacidade, termos, contato, reembolso e ajuda acessíveis.

---

## 3. Auditoria de intenção e canibalização

Criar um mapa contendo:

- URL;
- artigoId;
- idioma;
- cluster;
- palavra-chave principal;
- palavras secundárias;
- consulta principal observada no Search Console;
- posição;
- impressões;
- página potencialmente concorrente.

### Casos prioritários

- trabalho informal versus bicos no currículo;
- trabalho informal versus experiência não comprovada;
- trabalho autônomo versus MEI no currículo;
- currículo simples do blog versus landing institucional;
- currículo em inglês do blog versus página comercial;
- ATS genérico em PT, EN e ES;
- Gupy do blog versus landing da Gupy.

### Regra

Não criar nova URL enquanto uma página existente puder responder à mesma intenção por meio de uma seção adicional.

---

## 4. Auditoria dos CTAs e experiência comercial

### Verificar por artigo

- quantidade de CTAs;
- posição do primeiro CTA;
- correspondência com a intenção;
- destino comercial;
- uso do template gratuito;
- uso do banner do Applin;
- presença do guia do produto;
- repetição dos mesmos textos;
- impacto sobre a leitura.

### Regras recomendadas

- artigos informacionais devem entregar valor antes de vender;
- template gratuito apenas quando complementar à intenção;
- guia do produto apenas quando conectado ao problema explicado;
- banner final pode ser mais comercial;
- não aplicar defaults comerciais a todo artigo novo sem configuração explícita;
- manter UTMs e eventos por `articleId`, posição, variante e destino.

---

## 5. Auditoria específica do sinal “conteúdo de baixo valor”

Criar uma seção no relatório respondendo:

1. Quantos artigos oferecem exemplos realmente exclusivos?
2. Quantos possuem apenas estrutura semelhante e conteúdo genérico?
3. Quantos possuem fontes confiáveis?
4. Quantos apresentam experiência própria do Applin?
5. Quantos possuem tradução adaptada ao mercado local?
6. Quantos têm excesso de CTAs em relação ao conteúdo?
7. Há páginas finas, vazias, incompletas ou muito semelhantes?
8. Há páginas institucionais suficientes e facilmente acessíveis?
9. O blog parece uma publicação editorial ou uma coleção de landing pages?
10. Quais cinco mudanças aumentariam mais o valor percebido sem criar novos artigos?

A auditoria não deve produzir um “score HCU” nem afirmar que uma página será penalizada. Deve registrar sinais observáveis e evidências.

---

# PARTE C — Entregáveis

## 1. Relatório principal

Criar:

`docs/blog-audit-2026-08.md`

Estrutura mínima:

1. resumo executivo;
2. baseline do Search Console;
3. inventário dos artigos;
4. auditoria técnica;
5. auditoria editorial;
6. intenção e canibalização;
7. CTAs e experiência comercial;
8. risco de baixo valor;
9. quick wins;
10. backlog priorizado;
11. mudanças executadas nas três páginas;
12. plano de medição.

## 2. Backlog priorizado

Classificar itens como:

- P0 — bloqueio técnico ou indexação;
- P1 — quick win com dados do Search Console;
- P2 — melhoria editorial relevante;
- P3 — evolução futura.

Cada item deve ter:

- problema;
- evidência;
- arquivo ou URL;
- ação recomendada;
- esforço estimado: baixo, médio ou alto;
- impacto esperado;
- status.

## 3. Mudanças de conteúdo

Alterar somente as três páginas prioritárias e os links internos necessários.

## 4. Resumo final

Ao concluir, apresentar:

- arquivos alterados;
- problemas técnicos encontrados;
- problemas editoriais encontrados;
- alterações aplicadas;
- itens adiados;
- comandos executados;
- resultados de lint, testes e build;
- instruções para comparar os dados após 14 dias.

---

# PARTE D — Fora do escopo

- Reescrever os 19 artigos.
- Criar dezenas de novos conteúdos.
- Solicitar novamente o AdSense neste ciclo.
- Alterar preços ou fluxo do produto.
- Criar backend de busca.
- Implementar ferramenta externa de SEO.
- Criar score proprietário de HCU.
- Alterar slugs já indexados.
- Trocar a arquitetura central do blog sem evidência de necessidade.

---

# Critérios de aceite

- Auditoria documentada em `docs/blog-audit-2026-08.md`.
- Baseline preservado antes das mudanças.
- Somente três conteúdos principais revisados.
- Consultas reais do Search Console incorporadas de forma natural.
- URLs, canonicals e intenção principal preservados.
- Pelo menos três links internos contextuais apontando para cada página prioritária.
- Nenhuma afirmação ou dado inventado.
- Nenhuma alegação de revisão por especialistas sem identificação.
- CTAs não prejudicam a resposta inicial nem a leitura mobile.
- Sitemap, canonical, hreflang e structured data validados.
- Lint, testes e build de produção aprovados.
- Plano claro para nova leitura das métricas após 14 dias.
