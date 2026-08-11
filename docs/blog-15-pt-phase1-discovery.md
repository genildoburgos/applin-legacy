# Descoberta dos 15 drafts brasileiros do blog — Fase 1

> Data da auditoria: 2026-08-11  
> Escopo: descoberta técnico-editorial, sem criação de artigos  
> Estado da fonte editorial: bloqueado por indisponibilidade de acesso ao Notion

## 1. Resumo executivo

Os 15 URLs obrigatórios foram solicitados individualmente. A tentativa pelo navegador de pesquisa retornou `401 Unauthorized` para o lote de páginas e a verificação individual por HTTP retornou `Tunnel connection failed: 403 Forbidden` em **cada URL**. Portanto, nenhuma página pôde ser aberta além dos títulos fornecidos na solicitação; título não foi tratado como evidência de briefing completo.

| Resultado | Quantidade |
|---|---:|
| Acessível e completo | 0 |
| Acessível, mas incompleto | 0 |
| Inacessível | 15 |
| Criar diretamente | 0 |
| Reformular antes de criar | 15 |
| Consolidar em página existente | 0 |

“Reformular antes de criar” significa, neste relatório, **não criar enquanto o briefing não for disponibilizado e confrontado com o mapa preliminar**. Não é uma conclusão sobre a qualidade da pauta. A consolidação também não pode ser determinada definitivamente sem a intenção e a estrutura editorial originais.

O registro efetivamente usado pelo frontend contém 19 `articleId`s, todos com tradução PT-BR publicada; assim, a premissa de “10 artigos publicados” está desatualizada em relação ao checkout auditado. Há ainda traduções EN/ES em parte dos manifestos. Os maiores riscos são: (1) criar conteúdo sem fonte editorial; (2) sobreposição direta com eletricista e motorista; (3) sobreposição entre as pautas 20–22; (4) aproximação excessiva da pauta 23 com ATS/Gupy/IA; (5) confundir o comparativo PDF/Word com promessa comercial; e (6) misturar o guia de WhatsApp com LPs ou fluxos operacionais.

As propostas de IDs, slugs, clusters e relações abaixo são **hipóteses técnicas reversíveis**, baseadas somente nos títulos fornecidos e no contrato do código. Não são extrações do Notion nem autorização para implementar.

## 2. Matriz dos 15 artigos

| Nº | Pauta | Notion | Acesso | Article ID proposto | Slug proposto | Cluster | Papel | Parent pillar | Referência no código | Decisão |
|---:|---|---|---|---|---|---|---|---|---|---|
| 02 | Eletricista industrial ou predial: o que muda no currículo | [ID `3a76ad1f9d568163ab30ffa5d3e7b3c6`](https://app.notion.com/p/3a76ad1f9d568163ab30ffa5d3e7b3c6) | inacessível | `industrial-building-electrician-resume` | `curriculo-eletricista-industrial-predial` | `profissoes-oficios` | satellite | `electrician-resume` | `electrician-resume` | reformular antes de criar |
| 10 | Currículo para motorista de caminhão | [ID `3a76ad1f9d56813f83a9df7ab6743504`](https://app.notion.com/p/3a76ad1f9d56813f83a9df7ab6743504) | inacessível | `truck-driver-resume` | `curriculo-para-motorista-de-caminhao` | `profissoes-oficios` | satellite | `driver-resume` | `driver-resume` | reformular antes de criar |
| 13 | Currículo para operador de caixa | [ID `3a76ad1f9d568132a2a3c8ecaaace05a`](https://app.notion.com/p/3a76ad1f9d568132a2a3c8ecaaace05a) | inacessível | `cashier-resume` | `curriculo-para-operador-de-caixa` | `profissoes-oficios` | satellite | `simple-professional-resume` | `general-services-resume` | reformular antes de criar |
| 14 | Currículo para vendedor de loja sem inventar metas | [ID `3a76ad1f9d568185b696dfb46420c738`](https://app.notion.com/p/3a76ad1f9d568185b696dfb46420c738) | inacessível | `retail-salesperson-resume` | `curriculo-para-vendedor-de-loja` | `profissoes-oficios` | satellite | `simple-professional-resume` | `general-services-resume` | reformular antes de criar |
| 15 | Currículo para porteiro ou controlador de acesso | [ID `3a76ad1f9d56814eb49dd54ffbe9321b`](https://app.notion.com/p/3a76ad1f9d56814eb49dd54ffbe9321b) | inacessível | `doorman-access-controller-resume` | `curriculo-para-porteiro-controlador-de-acesso` | `profissoes-oficios` | satellite | `simple-professional-resume` | `general-services-resume` | reformular antes de criar |
| 16 | Currículo para auxiliar de produção | [ID `3a76ad1f9d56812d80d4e3ee2bee2c32`](https://app.notion.com/p/3a76ad1f9d56812d80d4e3ee2bee2c32) | inacessível | `production-assistant-resume` | `curriculo-para-auxiliar-de-producao` | `profissoes-oficios` | satellite | `simple-professional-resume` | `general-services-resume` | reformular antes de criar |
| 17 | Currículo para cuidador de idosos | [ID `3a76ad1f9d56819f846cd6e5aa77677b`](https://app.notion.com/p/3a76ad1f9d56819f846cd6e5aa77677b) | inacessível | `elderly-caregiver-resume` | `curriculo-para-cuidador-de-idosos` | `profissoes-oficios` | satellite | `simple-professional-resume` | `general-services-resume` | reformular antes de criar |
| 18 | Currículo para recepcionista | [ID `3a76ad1f9d5681708ccef54e15010c27`](https://app.notion.com/p/3a76ad1f9d5681708ccef54e15010c27) | inacessível | `receptionist-resume` | `curriculo-para-recepcionista` | `profissoes-oficios` | satellite | `simple-professional-resume` | `administrative-assistant-resume` | reformular antes de criar |
| 19 | Currículo para mecânico ou técnico de manutenção | [ID `3a76ad1f9d568145a34fde0557405747`](https://app.notion.com/p/3a76ad1f9d568145a34fde0557405747) | inacessível | `mechanic-maintenance-technician-resume` | `curriculo-mecanico-tecnico-manutencao` | `profissoes-oficios` | satellite | `simple-professional-resume` | `electrician-resume` | reformular antes de criar |
| 20 | Seu cargo diz pouco? Descreva o que realmente fazia | [ID `3a76ad1f9d568191900ecf50e37a325e`](https://app.notion.com/p/3a76ad1f9d568191900ecf50e37a325e) | inacessível | `describe-actual-job-duties` | `como-descrever-o-que-fazia-no-curriculo` | `formatacao-legibilidade` | satellite | `simple-professional-resume` | `informal-work-resume` | reformular antes de criar |
| 21 | Transforme tarefas do dia a dia em frases fortes | [ID `3a76ad1f9d568169b020d356bfac5b87`](https://app.notion.com/p/3a76ad1f9d568169b020d356bfac5b87) | inacessível | `write-strong-resume-bullets` | `como-transformar-tarefas-em-frases-no-curriculo` | `formatacao-legibilidade` | satellite | `simple-professional-resume` | `self-employed-resume` | reformular antes de criar |
| 22 | Resultados no currículo quando você não tem números | [ID `3a76ad1f9d56819993c8d62a5980bca1`](https://app.notion.com/p/3a76ad1f9d56819993c8d62a5980bca1) | inacessível | `resume-results-without-numbers` | `resultados-no-curriculo-sem-numeros` | `formatacao-legibilidade` | satellite | `simple-professional-resume` | `informal-work-resume` | reformular antes de criar |
| 23 | Escolha palavras-chave da vaga sem copiar tudo | [ID `3a76ad1f9d56812bb70af5a8533b386a`](https://app.notion.com/p/3a76ad1f9d56812bb70af5a8533b386a) | inacessível | `select-job-description-keywords` | `como-escolher-palavras-chave-da-vaga` | `palavras-chave` | satellite | `ats-resume-basics` | `ai-resume-writing` | reformular antes de criar |
| 24 | Como enviar currículo pelo WhatsApp | [ID `3a76ad1f9d56818e8f7ee422d5addb75`](https://app.notion.com/p/3a76ad1f9d56818e8f7ee422d5addb75) | inacessível | `send-resume-by-whatsapp` | `como-enviar-curriculo-pelo-whatsapp` | `plataformas-recrutamento` | satellite | `simple-professional-resume` | `simple-professional-resume` | reformular antes de criar |
| 25 | Currículo em PDF ou Word | [ID `3a76ad1f9d5681c79304edd50332395f`](https://app.notion.com/p/3a76ad1f9d5681c79304edd50332395f) | inacessível | `pdf-vs-word-resume` | `curriculo-em-pdf-ou-word` | `formatacao-legibilidade` | satellite | `simple-professional-resume` | `ats-resume-basics` | reformular antes de criar |

### Validação preliminar das propostas

- Os 15 `articleId`s e os 15 slugs são distintos entre si e não colidem exatamente com o registro atual.
- Todos usam kebab-case ASCII, conforme o validador e o script de geração.
- Todos os clusters existem em `BLOG_CLUSTERS`; `informational` é a intenção provisória válida para os 15. A intenção deve ser confirmada no Notion antes da Fase 2.
- Os destinos comerciais provisórios são `/canvas`, exceto se o briefing determinar outro valor pertencente a `BLOG_COMMERCIAL_TARGETS`.
- Relações propostas usam pilares existentes. A exceção conceitual é eletricista/motorista, cujos pais são os guias profissionais gerais já publicados.

## 3. Extração editorial por pauta

Nenhum conteúdo editorial foi extraído: as páginas estão inacessíveis. Em cada ficha, o título e o número são apenas os rótulos fornecidos na solicitação. Todos os demais campos permanecem explicitamente “não confirmado”.

### 02 — Eletricista industrial ou predial: o que muda no currículo

- **Notion:** `3a76ad1f9d568163ab30ffa5d3e7b3c6` — https://app.notion.com/p/3a76ad1f9d568163ab30ffa5d3e7b3c6
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Palavra-chave principal, secundárias, intenção, público, prioridade, cluster editorial, ângulo, H2/H3, exemplos, FAQ, fontes, links internos, CTA e restrições:** não confirmados.

### 10 — Currículo para motorista de caminhão

- **Notion:** `3a76ad1f9d56813f83a9df7ab6743504` — https://app.notion.com/p/3a76ad1f9d56813f83a9df7ab6743504
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 13 — Currículo para operador de caixa

- **Notion:** `3a76ad1f9d568132a2a3c8ecaaace05a` — https://app.notion.com/p/3a76ad1f9d568132a2a3c8ecaaace05a
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 14 — Currículo para vendedor de loja sem inventar metas

- **Notion:** `3a76ad1f9d568185b696dfb46420c738` — https://app.notion.com/p/3a76ad1f9d568185b696dfb46420c738
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 15 — Currículo para porteiro ou controlador de acesso

- **Notion:** `3a76ad1f9d56814eb49dd54ffbe9321b` — https://app.notion.com/p/3a76ad1f9d56814eb49dd54ffbe9321b
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 16 — Currículo para auxiliar de produção

- **Notion:** `3a76ad1f9d56812d80d4e3ee2bee2c32` — https://app.notion.com/p/3a76ad1f9d56812d80d4e3ee2bee2c32
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 17 — Currículo para cuidador de idosos

- **Notion:** `3a76ad1f9d56819f846cd6e5aa77677b` — https://app.notion.com/p/3a76ad1f9d56819f846cd6e5aa77677b
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 18 — Currículo para recepcionista

- **Notion:** `3a76ad1f9d5681708ccef54e15010c27` — https://app.notion.com/p/3a76ad1f9d5681708ccef54e15010c27
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 19 — Currículo para mecânico ou técnico de manutenção

- **Notion:** `3a76ad1f9d568145a34fde0557405747` — https://app.notion.com/p/3a76ad1f9d568145a34fde0557405747
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 20 — Seu cargo diz pouco? Descreva o que realmente fazia

- **Notion:** `3a76ad1f9d568191900ecf50e37a325e` — https://app.notion.com/p/3a76ad1f9d568191900ecf50e37a325e
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 21 — Transforme tarefas do dia a dia em frases fortes

- **Notion:** `3a76ad1f9d568169b020d356bfac5b87` — https://app.notion.com/p/3a76ad1f9d568169b020d356bfac5b87
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 22 — Resultados no currículo quando você não tem números

- **Notion:** `3a76ad1f9d56819993c8d62a5980bca1` — https://app.notion.com/p/3a76ad1f9d56819993c8d62a5980bca1
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 23 — Escolha palavras-chave da vaga sem copiar tudo

- **Notion:** `3a76ad1f9d56812bb70af5a8533b386a` — https://app.notion.com/p/3a76ad1f9d56812bb70af5a8533b386a
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 24 — Como enviar currículo pelo WhatsApp

- **Notion:** `3a76ad1f9d56818e8f7ee422d5addb75` — https://app.notion.com/p/3a76ad1f9d56818e8f7ee422d5addb75
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

### 25 — Currículo em PDF ou Word

- **Notion:** `3a76ad1f9d5681c79304edd50332395f` — https://app.notion.com/p/3a76ad1f9d5681c79304edd50332395f
- **Acesso:** inacessível (`403 Forbidden` no túnel).
- **Título editorial:** não confirmado; rótulo acima veio do pedido.
- **Todos os demais campos editoriais exigidos:** não confirmados.

## 4. Inventário real e análise de canibalização

### 4.1 Inventário PT-BR efetivamente registrado

O canonical é derivado como `https://applin.com.br/blog/{slug}`. Todos os itens abaixo têm locale `pt-BR`, status `published` e intenção `informational`.

| Article ID | Slug | Título | Canonical | Cluster | Palavra-chave principal | Parent pillar |
|---|---|---|---|---|---|---|
| `administrative-assistant-resume` | `curriculo-auxiliar-administrativo` | Currículo para auxiliar administrativo: exemplos e habilidades | `https://applin.com.br/blog/curriculo-auxiliar-administrativo` | `profissoes-oficios` | currículo para auxiliar administrativo | `simple-professional-resume` |
| `ai-resume-writing` | `como-usar-ia-para-fazer-curriculo` | Como usar Inteligência Artificial para fazer currículo sem inventar dados | `https://applin.com.br/blog/como-usar-ia-para-fazer-curriculo` | `palavras-chave` | curriculo com ia | — |
| `ats-resume-basics` | `curriculo-ats-o-que-e` | Currículo ATS: o que é e como preparar o seu para sistemas de recrutamento | `https://applin.com.br/blog/curriculo-ats-o-que-e` | `ats-fundamentos` | curriculo ats | — |
| `career-change-resume` | `curriculo-para-transicao-de-carreira` | Currículo para Transição de Carreira: como destacar habilidades transferíveis | `https://applin.com.br/blog/curriculo-para-transicao-de-carreira` | `carreira` | curriculo transicao de carreira | — |
| `career-gap-resume` | `como-explicar-lacuna-no-curriculo` | Como explicar uma lacuna no currículo sem se expor demais | `https://applin.com.br/blog/como-explicar-lacuna-no-curriculo` | `retorno-mercado` | como explicar lacuna no currículo | `simple-professional-resume` |
| `driver-resume` | `curriculo-para-motorista` | Currículo para motorista: CNH, EAR, cursos e rotas | `https://applin.com.br/blog/curriculo-para-motorista` | `profissoes-oficios` | currículo para motorista | `simple-professional-resume` |
| `electrician-resume` | `curriculo-para-eletricista` | Currículo para eletricista: serviços, NR-10 e manutenção | `https://applin.com.br/blog/curriculo-para-eletricista` | `profissoes-oficios` | currículo para eletricista | `simple-professional-resume` |
| `english-resume` | `como-fazer-curriculo-em-ingles` | Como fazer um currículo em inglês (Resume) para vagas internacionais | `https://applin.com.br/blog/como-fazer-curriculo-em-ingles` | `formatacao-legibilidade` | curriculo em ingles | — |
| `first-job-resume` | `curriculo-primeiro-emprego-sem-experiencia` | Currículo primeiro emprego: modelo simples para quem não tem experiência | `https://applin.com.br/blog/curriculo-primeiro-emprego-sem-experiencia` | `carreira` | curriculo primeiro emprego | — |
| `general-services-resume` | `curriculo-para-servicos-gerais` | Currículo para serviços gerais com exemplos prontos para copiar | `https://applin.com.br/blog/curriculo-para-servicos-gerais` | `profissoes-oficios` | currículo para serviços gerais | `simple-professional-resume` |
| `gupy-resume-screening` | `como-passar-na-gupy-dicas-curriculo` | Como passar na Gupy: currículo com mais aderência para a triagem | `https://applin.com.br/blog/como-passar-na-gupy-dicas-curriculo` | `plataformas-recrutamento` | curriculo gupy | — |
| `informal-work-resume` | `como-colocar-trabalho-informal-no-curriculo` | Como colocar trabalho informal no currículo sem mentir | `https://applin.com.br/blog/como-colocar-trabalho-informal-no-curriculo` | `experiencia-informal-autonomo` | como colocar trabalho informal no currículo | `simple-professional-resume` |
| `internship-resume` | `curriculo-para-estagio-como-fazer` | Currículo para estágio: como fazer sem experiência com exemplos | `https://applin.com.br/blog/curriculo-para-estagio-como-fazer` | `carreira` | curriculo para estagio | — |
| `junior-developer-resume` | `curriculo-para-programador-junior` | Currículo para Programador Júnior: como se destacar e conseguir entrevistas | `https://applin.com.br/blog/curriculo-para-programador-junior` | `carreira` | curriculo programador junior | — |
| `long-experience-resume` | `como-resumir-muita-experiencia-no-curriculo` | Como resumir muita experiência no currículo | `https://applin.com.br/blog/como-resumir-muita-experiencia-no-curriculo` | `profissionais-50-plus` | como resumir muita experiência no currículo | `simple-professional-resume` |
| `older-worker-resume` | `curriculo-para-profissionais-acima-de-50-anos` | Currículo para profissionais acima de 50 anos | `https://applin.com.br/blog/curriculo-para-profissionais-acima-de-50-anos` | `profissionais-50-plus` | currículo para profissionais acima de 50 anos | `simple-professional-resume` |
| `return-to-work-resume` | `curriculo-para-voltar-ao-mercado-de-trabalho` | Currículo para voltar ao mercado de trabalho | `https://applin.com.br/blog/curriculo-para-voltar-ao-mercado-de-trabalho` | `retorno-mercado` | currículo para voltar ao mercado de trabalho | `simple-professional-resume` |
| `self-employed-resume` | `como-colocar-trabalho-autonomo-no-curriculo` | Como colocar trabalho autônomo no currículo: exemplos práticos | `https://applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo` | `experiencia-informal-autonomo` | como colocar trabalho autônomo no currículo | `simple-professional-resume` |
| `simple-professional-resume` | `como-fazer-curriculo-simples-e-profissional` | Como fazer um currículo simples e profissional: passo a passo com exemplos | `https://applin.com.br/blog/como-fazer-curriculo-simples-e-profissional` | `formatacao-legibilidade` | curriculo simples profissional | — |

O registro também contém traduções publicadas em `en-US` e `es-ES` para artigos multilíngues. A unidade de unicidade validada é locale + slug; o vínculo entre traduções é o `articleId`. O escopo dos 15 futuros itens é apenas PT-BR.

### 4.2 Conflitos especiais

#### Eletricista especializado versus eletricista geral

- **Intenção atual:** guia amplo sobre currículo de eletricista, serviços, NR-10 e manutenção.
- **Intenção proposta:** comparação específica entre atuação industrial e predial e o que deve mudar no currículo.
- **Diferenciação necessária:** o novo texto não pode repetir o passo a passo geral; deve responder à escolha/comparação de contextos, terminologia e evidências profissionais, conforme o briefing vier a confirmar.
- **Links:** novo → guia geral; guia geral → novo em seção sobre especialização.
- **Risco SERP:** alto, pela coincidência do head term “currículo para eletricista”.
- **Decisão:** reformular antes de criar; manter slug comparativo e `parentPillarId: electrician-resume` se o briefing confirmar esse recorte.

#### Motorista de caminhão versus motorista geral

- **Intenção atual:** currículo geral para motorista, já cobrindo CNH, EAR, cursos e rotas.
- **Intenção proposta:** necessidades próprias do transporte de carga/caminhão.
- **Diferenciação necessária:** evitar repetir CNH/EAR de modo genérico; o briefing precisa provar cobertura própria suficiente.
- **Links:** ligação bidirecional entre guia geral e especialização.
- **Risco SERP:** alto.
- **Decisão:** reformular antes de criar; consolidar seria possível se o briefing for apenas um subconjunto do artigo atual, mas não há evidência para decidir agora.

#### Pautas 20, 21 e 22

- **Intenções propostas:** (20) descobrir/desambiguar responsabilidades por trás de um cargo genérico; (21) redigir bullets fortes a partir de tarefas; (22) demonstrar impacto qualitativo sem métricas inventadas.
- **Diferenciação:** cada página precisa ter uma pergunta primária e exemplos próprios. A 20 trata de levantamento de conteúdo; a 21, técnica de escrita; a 22, evidência de resultado sem números.
- **Links:** fluxo 20 → 21 → 22, com retorno ao pilar `simple-professional-resume`.
- **Risco SERP:** médio/alto entre as três e com seções já existentes de guias profissionais, informal e autônomo.
- **Decisão:** reformular as três antes de criar; consolidar uma ou mais se os briefings repetirem H2s, exemplos e intenção.

#### Palavras-chave versus ATS, IA e Gupy

- **Intenções atuais:** ATS explica o sistema; IA explica uso seguro de IA; Gupy trata de uma plataforma específica.
- **Intenção proposta:** método manual para selecionar termos de uma descrição de vaga sem copiar indiscriminadamente.
- **Diferenciação:** concentrar na seleção/classificação e inserção verdadeira de termos; não reexplicar ATS, não virar tutorial de IA e não prometer aprovação na Gupy.
- **Links:** pauta 23 → ATS/IA/Gupy; esses pilares podem apontar para o método detalhado.
- **Risco SERP:** médio.
- **Decisão:** reformular antes de criar; `palavras-chave` e pai `ats-resume-basics` são provisórios.

#### PDF ou Word versus páginas comerciais

- **Intenção atual adjacente:** o produto entrega PDF e DOCX e o template gratuito oferece DOCX; o guia ATS já menciona legibilidade de PDF.
- **Intenção proposta:** decisão de formato de envio conforme canal/requisito, não venda de template nem promessa de compatibilidade universal.
- **Diferenciação:** separar formato de edição, formato final e exigência explícita da vaga/plataforma. Não hardcodar preço nem transformar o artigo em página de exportação.
- **Links:** guia → ATS, template grátis e `/canvas`, somente onde editorialmente natural.
- **Risco SERP:** médio, sobretudo com páginas comerciais de modelo/entrega.
- **Decisão:** reformular antes de criar.

#### Envio por WhatsApp versus ajuda/fluxos comerciais

- **Intenção proposta:** orientar a candidatura por conversa/anexo no WhatsApp.
- **Diferenciação:** conteúdo informacional, sem assumir recursos internos do produto, sem usar ou indexar LP de campanha como substituta e sem documentar fluxo operacional inexistente.
- **Links:** artigo → currículo simples e, se confirmado pelo briefing, PDF/Word; CTA comercial → um destino permitido.
- **Risco SERP:** baixo/médio no blog, mas há risco de confusão de arquitetura com `/lp/whatsapp` noindex.
- **Decisão:** reformular antes de criar.

### 4.3 Demais pautas profissionais

Operador de caixa, vendedor, porteiro/controlador, auxiliar de produção, cuidador, recepcionista e mecânico/técnico não têm colisão exata de slug ou título no registro. Ainda assim, todos repetem o padrão “currículo para [profissão]” e devem se diferenciar por tarefas e evidências reais, sem inventar certificações, ferramentas, metas, procedimentos, regulamentação ou métricas. O risco preliminar é baixo a médio dentro do cluster `profissoes-oficios`. O guia de recepcionista se aproxima do administrativo; mecânico/manutenção se aproxima do eletricista; esses pares exigem links cruzados apenas se o briefing sustentar a relação.

## 5. Contrato técnico para a Fase 2

### 5.1 Pré-condição editorial

1. Obter acesso completo ou exportação integral dos 15 briefings.
2. Preencher todos os campos listados na seção 3 com evidência da página.
3. Reavaliar IDs, slugs, intenção, clusters, papel, pais, relacionados e decisões; nada da matriz preliminar deve ser copiado automaticamente.
4. Resolver as seis áreas de canibalização antes de redigir.

### 5.2 Artefatos a criar somente na Fase 2

Para cada pauta aprovada, criar um diretório sob `apps/front/src/content/blog/<articleId>/` com:

- `manifest.ts`, usando `defineBlogArticle`, tradução `pt-BR`, `status: "draft"` e todos os campos obrigatórios tipados;
- `pt.tsx`, contendo o artigo completo, somente quando a Fase 2 autorizar redação;
- imagens apenas se estiverem no escopo posterior e com caminhos reais, nunca placeholders.

Depois de todos os diretórios estarem completos, executar `npm run blog:sync` em `apps/front` para regenerar `registry.generated.ts`; esse arquivo nunca deve ser editado manualmente.

### 5.3 Regras do manifesto e do registro

- `articleId` e slug em kebab-case; `articleId` único globalmente e slug único por locale.
- Usar somente locales, status, clusters, intenções, prioridades, papéis, mercados e destinos comerciais declarados em `config.ts`.
- Para `source: "notion"`, informar `notionPageId`; preencher palavra-chave principal quando o artigo for publicado.
- Satélite deve ter `parentPillarId` existente. `relatedArticleIds` não pode conter o próprio ID, duplicatas ou IDs inexistentes.
- Datas devem ser reais, `YYYY-MM-DD`, com `updatedAt >= publishedAt` e `reviewedAt >= updatedAt`. A Fase 2 deve definir a semântica de data para drafts, pois o tipo ainda exige `publishedAt`.
- Fontes precisam de título e URL HTTP(S) válida; não criar referências que não estejam no briefing ou em pesquisa editorial autorizada.
- Artigo `published` exige `contentLoader`; conteúdo localizado órfão é inválido. Draft não entra no hub publicado, static params, sitemap, relacionados ou hreflang publicado.
- Canonical deriva da rota localizada; metadata usa o domínio `https://applin.com.br`. Draft recebe `noindex, follow` pela função de metadata, embora não ganhe static param enquanto `dynamicParams = false`.
- FAQ estruturada só pode refletir FAQ visível no HTML. Preços, se surgirem em CTA/oferta, vêm das constantes reais de billing.

### 5.4 Comportamento confirmado do frontend

- `registry.generated.ts` importa manifestos; `registry.ts` achata traduções e registra loaders de conteúdo.
- O hub consome somente `getPublishedBlogPosts`.
- `generateStaticParams` usa somente publicados e as rotas têm `dynamicParams = false`; portanto, drafts não são navegáveis no build normal.
- Sitemap inclui somente publicados, usa `updatedAt` como `lastModified` e calcula alternates a partir de traduções publicadas.
- Canonical, Open Graph URL, robots e hreflang são montados por `buildBlogArticleMetadata`; alternates só incluem traduções publicadas e `x-default` depende da tradução PT-BR publicada.
- O validador cobre IDs/slugs duplicados, enums, datas, loaders, conteúdo órfão, relações, pais, rastreabilidade Notion, URLs de fontes e coerência de canonical.

## 6. Bloqueios e perguntas abertas

### Bloqueio principal

As 15 páginas retornaram bloqueio de rede/autorização. Para cada uma faltam: título editorial confirmado, palavras-chave principal/secundárias, intenção, público, prioridade, cluster editorial, ângulo, diferencial, H2/H3, exemplos, FAQ, fontes, links internos, CTA e critérios/restrições. Nenhum desses itens deve ser inferido dos títulos.

### Perguntas para desbloqueio

1. As páginas podem ser publicadas para leitura, compartilhadas com a integração disponível ou exportadas integralmente em Markdown/PDF?
2. A contagem esperada de 10 publicados deve ser atualizada para os 19 PT-BR encontrados no registro, ou existe outro commit/branch de referência?
3. Drafts devem possuir `pt.tsx` completo já na Fase 2, ou a Fase 2 deve separar manifesto draft e redação? O pedido atual menciona ambos como futuros, mas o contrato permite draft sem loader.
4. Qual data deve preencher `publishedAt` em um draft ainda não publicado? O campo é obrigatório no tipo; usar data futura ou fictícia contrariaria as regras editoriais.
5. A prioridade, o papel pillar/satellite e o pai são definidos no Notion para todas as pautas ou precisam de decisão editorial após a extração?
6. Para eletricista e motorista, os briefings trazem recorte suficiente para página independente ou devem atualizar os guias gerais existentes?

### Garantia de escopo

Nesta fase foi criado somente este relatório. Nenhum diretório de artigo, `manifest.ts`, `pt.tsx` ou draft foi criado; `registry.generated.ts`, artigos publicados, sitemap, rotas e SEO não foram alterados. Não houve publicação.
