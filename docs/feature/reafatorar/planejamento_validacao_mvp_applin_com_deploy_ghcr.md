# Planejamento de Validação e Evolução do MVP — SaaS de Currículos com IA

## Status de execução do planejamento (atualizado em 05 de maio de 2026)

### Prioridades (seção 5)

| Item | Status | Observação |
|---|---|---|
| 5.1 Corrigir pós-geração e download | Feito | CTA principal de download e reforço de pós-geração implementados |
| 5.2 Confirmação antes de consumir crédito | Feito | Modal de confirmação implementado com variação para crédito gratuito |
| 5.3 Tratamento de input incompatível | Parcial | Melhorias em validação de vaga foram feitas; tratamento completo de parsing PDF ainda pendente |
| 5.4 Reorganizar experiência em torno de Currículos | Pendente | Não iniciado |
| 5.5 Landing/copy/FAQ | Pendente | Não iniciado |
| 5.6 Organização técnica/CI-CD API | Pendente | Não iniciado |
| 5.7 Polling, créditos e sincronização de pagamento | Pendente | Não iniciado |
| 5.8 Melhorar adaptação da IA para vaga | Pendente | Não iniciado |

### Prompts com execução já realizada (seção 13)

| Prompt | Status | Observação |
|---|---|---|
| Prompt 1 (mapear fluxo atual) | Feito | Consolidado em `docs/diagnostico_funil_mvp.md` |
| Prompt 2 / 17 (CTA download mais visível) | Feito | CTA de download reforçado no review/preview |
| Prompt 3 (confirmação de crédito) | Feito | Modal de confirmação implementado |
| Prompt 5 (eventos do funil) | Parcial | Eventos de download e vaga implementados; restante de analytics ainda pendente |
| Prompt 16 (limite/normalização da vaga) | Feito | Limite para 8000 + normalização + contador + eventos |
| Prompt 15 / 18 / 19 / 20 | Pendente | Ainda não implementados |

### Itens excluídos desta rodada

- Nenhum item foi excluído do planejamento.
- Os itens não implementados permanecem explicitamente pendentes.

## 1. Contexto do produto

O produto é um SaaS para criação de currículos bem formatados, modernos e ATS-friendly. O fluxo principal atual é:

1. O usuário informa ou envia o currículo original.
2. O usuário informa a descrição de uma vaga.
3. A IA reescreve/adapta o currículo para aquela vaga.
4. O usuário pode editar o currículo gerado.
5. O usuário pode baixar/exportar o currículo.

Modelo atual de monetização:

- Teste grátis inicial.
- Compra de créditos.
- Cada geração consome 1 crédito.

Hipótese central do produto:

> Pessoas em busca de vaga querem gerar currículos mais bem formatados, modernos e adaptados para descrições específicas de vaga, com maior chance de passar por ATS e chamar atenção de recrutadores.

---

## 2. Resultado da primeira validação

A primeira rodada de validação foi feita principalmente com colegas de faculdade, amigos e alguns grupos de WhatsApp/Telegram de pessoas técnicas.

### 2.1 O que funcionou

A partir dos relatos coletados, houve sinais positivos:

- A ideia foi bem recebida.
- O sistema funcionou de ponta a ponta para a maioria dos usuários.
- A maioria conseguiu gerar o currículo.
- O output da IA foi considerado bom ou pelo menos editável.
- Os modelos visuais foram bem avaliados.
- A interface, em geral, não impediu o uso.
- Alguns usuários editaram o currículo sem grandes problemas.
- Houve poucos bugs críticos.
- Alguns feedbacks espontâneos apontaram melhorias relevantes.

Exemplos de feedbacks recebidos:

- Gostaram dos modelos.
- Gostaram da possibilidade de criar sem usar IA e editar manualmente.
- Sugeriram confirmar antes de consumir crédito.
- Sugeriram melhorar botão/hover de salvar e fechar.
- Sugeriram adicionar feedback do currículo em relação à vaga.
- Apontaram que o botão de baixar PDF não estava claro ou não funcionava corretamente em algum caso.
- Um usuário relatou que o currículo foi reorganizado, mas não focou tanto no que a vaga pedia.

### 2.2 O que gerou alerta

Os principais pontos de alerta foram:

- A maioria dos usuários gerou o currículo, olhou o resultado e parou.
- Poucos fizeram download do currículo.
- Alguns usuários disseram que não viram onde baixar.
- Um usuário mencionou que só conseguiu baixar um link ou que o botão de baixar não estava funcionando.
- A tração em leads frios foi baixa.
- O uso veio principalmente de amigos ou pessoas acionadas diretamente.
- Muitos testaram como favor ou curiosidade, não necessariamente com uma vaga real em mente.
- Alguns feedbacks foram mais técnicos do que de usuário final.

### 2.3 Interpretação estratégica

A primeira validação mostra bons sinais de:

- Usabilidade inicial.
- Interesse conceitual.
- Qualidade aceitável do output da IA.
- Baixo nível de fricção técnica no fluxo de geração.

Porém, ainda não valida demanda real de mercado.

O principal ponto ainda não validado é:

> Pessoas que estão realmente procurando emprego ou estágio geram, baixam, usam e pagam por currículos adaptados para vagas reais?


### 2.4 Evidências complementares dos logs da API — 01 e 02 de maio de 2026

Além dos feedbacks qualitativos, os logs da API analisados no período de 01 a 02 de maio de 2026 trouxeram evidências quantitativas iniciais sobre uso, funil e saúde técnica do MVP.

> Observação: a amostra ainda é pequena e concentrada em um período curto. Estes dados devem ser usados como linha de base para priorização, não como conclusão definitiva de mercado.

#### KPIs observados nos logs

| Indicador | Valor observado | Leitura |
|---|---:|---|
| Usuários identificados | Aproximadamente 8 | Base inicial pequena, adequada para aprendizado qualitativo |
| Gerações com sucesso | 6 | Confirma que o fluxo principal funciona para parte relevante dos usuários |
| Gerações com erro e estorno | 4 | Todas concentradas em um mesmo usuário, sugerindo problema específico de input/arquivo |
| Downloads de PDF confirmados | 3 | Conversão geração → download em torno de 50% no recorte analisado |
| Tentativas de checkout | 4 | Sinal inicial positivo de interesse comercial, mesmo sem validação completa de compra |
| Novos registros via e-mail | 1 | Predomínio de autenticação via Google |

#### Funil observado

| Etapa | Sinal nos logs | Interpretação |
|---|---|---|
| Acesso/autenticação | Muitos eventos de login e chamadas `/auth/me` | Usuários conseguiram acessar, mas há ruído técnico de autenticação |
| Geração | 10 tentativas totais | O fluxo principal foi acionado, mas precisa reduzir falhas |
| Preview/edição | Alto volume de chamadas `POST /preview-html` | Usuários revisam bastante o conteúdo gerado |
| Download | 3 downloads confirmados | Há queda relevante entre gerar/revisar e baixar |
| Checkout | 4 intenções iniciadas | Existe sinal inicial de monetização a investigar |

#### Leitura estratégica dos logs

Os logs reforçam uma hipótese central já observada nas conversas: os usuários conseguem chegar à geração e interagem com o preview, mas nem todos chegam ao download. Isso não prova falta de interesse; pode indicar fricção de UX, baixa visibilidade do CTA, falta de confiança no resultado ou ausência de contexto real de candidatura.

O alto volume de `preview-html` é positivo porque sugere que o usuário está revisando o conteúdo. Porém, se a revisão não termina em download, o pós-geração precisa conduzir melhor para a ação final: comparar, editar se necessário, baixar e usar na candidatura.

#### Pontos técnicos observados

| Ponto | Evidência | Prioridade |
|---|---|---|
| Parsing de PDF | Erro `bad XRef entry` impediu um usuário de gerar 4 vezes | Alta |
| Limite de descrição da vaga | Vários erros 400 por `jobDescription` acima de 4.000 caracteres | Alta |
| Download pouco acionado | `preview-html` frequente, mas poucos eventos de download | Alta |
| Autenticação | Muitas chamadas 401 em `/auth/me` | Média |
| Segurança/autorização | Um acesso 403 ao tentar abrir currículo de outro usuário | Manter monitoramento; comportamento esperado se o bloqueio funcionou |
| Webhook Mercado Pago | `Payment not found` ao buscar pagamento após webhook | Média |

#### Implicações para o planejamento

Com base nos logs, entram como prioridades adicionais da próxima etapa:

- Melhorar tratamento de PDF incompatível/corrompido.
- Aumentar ou tratar melhor o limite da descrição da vaga.
- Tornar o botão de download mais visível no preview.
- Diferenciar eventos de `clicou_baixar_pdf`, `download_url_gerada`, `download_concluido` e `download_falhou`.
- Investigar ruído de autenticação em `/auth/me` para reduzir logs 401 desnecessários.
- Tornar o webhook de pagamento resiliente a atraso do provedor.
- Manter o bloqueio de acesso entre usuários e registrar tentativas suspeitas sem expor dados.

---

## 3. Hipóteses atuais

### 3.1 Hipótese principal

O produto resolveu razoavelmente bem a geração do currículo, mas o usuário ainda não percebeu claramente o próximo passo de valor: baixar, confiar e usar em uma candidatura real.

O fluxo pós-geração precisa conduzir o usuário de:

> “Olhei e achei legal.”

para:

> “Esse currículo está melhor que o meu, entendo por que está melhor, confio nele, sei onde baixar e vou usar em uma vaga real.”

### 3.2 Hipóteses para baixa taxa de download

Existem pelo menos quatro hipóteses possíveis:

#### Hipótese 1 — Problema de UX

O botão de download não estava claro, visível ou funcionando corretamente.

Evidências:

- Usuários disseram que não viram onde baixava.
- Um usuário mencionou problema com o botão de baixar.
- Outro disse que baixou link ou não entendeu o download do PDF.

#### Hipótese 2 — Falta de contexto real de candidatura

Os usuários estavam apenas testando por curiosidade ou para ajudar, não para se candidatar a uma vaga real.

Evidências:

- A maioria eram amigos ou colegas.
- Muitos testaram após pedido direto.
- Alguns não tinham intenção clara de usar o currículo depois.

#### Hipótese 3 — Falta de confiança no currículo gerado

Os usuários podem ter gostado visualmente do resultado, mas não confiaram o suficiente para usar em uma candidatura real.

Evidências:

- Poucos baixaram.
- Alguns olharam e pararam.
- Um feedback indicou que a IA reorganizou, mas não adaptou suficientemente ao contexto da vaga.

#### Hipótese 4 — Proposta de valor incompleta

Talvez o maior valor percebido não esteja apenas em gerar um currículo bonito, mas em analisar o currículo contra a vaga e explicar o que deve ser melhorado.

Evidências:

- Um usuário sugeriu feedback do currículo em relação à vaga.
- A adaptação para a vaga é o diferencial mais forte do produto.
- Explicar as melhorias pode aumentar confiança e percepção de valor.

---

## 4. Objetivo da próxima etapa

A próxima etapa não deve ser escalar aquisição nem construir muitas features novas. O objetivo deve ser validar o comportamento real no funil:

```text
Gerou currículo → Entendeu o valor → Baixou PDF → Usou em candidatura real → Voltou ou pagou
```

Objetivo principal:

> Descobrir se pessoas com dor real baixam e usam o currículo gerado em candidaturas reais.

---

## 5. Plano de melhoria inicial

## 5.1 Prioridade 1 — Corrigir o fluxo pós-geração e download

O download é parte central do valor do produto. Se o usuário gera, mas não baixa, o valor não se concretiza.

### Alterações recomendadas

Após a geração, exibir uma tela ou seção clara com:

```text
Seu currículo está pronto

Antes de baixar:
1. Compare com seu currículo antigo
2. Veja se as informações estão corretas
3. Ajuste qualquer detalhe que queira personalizar
4. Use este currículo para se candidatar à vaga informada

[Baixar currículo em PDF]
[Editar currículo]
[Gerar nova versão]
```

O CTA principal deve ser:

```text
Baixar currículo em PDF
```

Evitar CTAs ambíguos como:

```text
Salvar
Exportar
Gerar link
Finalizar
Confirmar
```

### Seção de reforço de valor

Adicionar um bloco explicando o que foi feito:

```text
Este currículo foi adaptado com base na descrição da vaga enviada, priorizando clareza, palavras-chave relevantes e uma estrutura mais amigável para ATS.
```

Adicionar também:

```text
O que foi melhorado:
- Organização das experiências
- Adaptação para a vaga
- Estrutura mais clara para recrutadores
- Formatação compatível com leitura automatizada
```

### Objetivo dessa melhoria

Ajudar o usuário a:

- Entender o valor do currículo gerado.
- Comparar com o currículo antigo.
- Verificar se está correto.
- Confiar mais no resultado.
- Baixar o PDF.
- Usar em candidatura real.

---

## 5.2 Prioridade 2 — Confirmação antes de consumir crédito

Feedback recebido:

> Seria bom pedir uma confirmação antes de gerar o currículo e consumir o crédito.

### Fluxo recomendado

Antes de chamar a geração:

```text
Você está prestes a gerar um currículo adaptado para esta vaga.
Isso consumirá 1 crédito.

[Confirmar e gerar]
[Cancelar]
```

Para usuário em teste grátis:

```text
Você está usando seu crédito gratuito.
Após gerar, você poderá editar e baixar o currículo em PDF.

[Gerar meu currículo]
[Cancelar]
```

### Objetivo

- Reduzir frustração.
- Aumentar transparência.
- Evitar sensação de consumo inesperado.
- Melhorar confiança no produto.

---

## 5.3 Prioridade 3 — Tratamento de erro de input incompatível

Foi identificado um possível problema em que o conteúdo do currículo ou descrição da vaga não foi lido corretamente por causa do tipo/formato do conteúdo.

### Recomendações

Adicionar validação e mensagens claras:

```text
Não consegui ler corretamente este arquivo.
Tente enviar um PDF com texto selecionável ou cole o conteúdo do currículo no campo abaixo.
```

Também validar:

- Arquivo vazio.
- PDF escaneado sem texto.
- Texto extraído com poucos caracteres.
- Descrição de vaga muito curta.
- Currículo sem seções mínimas detectáveis.

### Objetivo

- Evitar geração ruim por input inválido.
- Melhorar percepção de qualidade da IA.
- Ajudar o usuário a corrigir o problema.

---

## 5.4 Prioridade 4 — Reorganizar a experiência principal do app em torno de Currículos

Esta melhoria faz sentido para a próxima etapa porque reduz a fragmentação do fluxo e concentra o valor principal do produto em um único lugar. Hoje, o usuário pode perceber o app como páginas separadas: gerar currículo, ver currículos, configurar conta e gerenciar planos. Para o MVP, a jornada deve ser mais simples:

```text
Criar currículo → Ver currículo gerado → Editar → Baixar PDF → Usar em candidatura
```

### Proposta de reorganização

Reduzir a estrutura principal do app para duas áreas:

```text
1. Currículos
   - Lista/cards de currículos gerados
   - Botão “Criar novo currículo”
   - Modal de geração de currículo
   - Ações: visualizar, editar, baixar PDF e gerar nova versão

2. Conta / Configurações
   - Dados da conta
   - Créditos disponíveis
   - Modal para compra de créditos
   - Histórico de pagamentos
   - Preferências e suporte/FAQ, se aplicável
```

### Alterações recomendadas

- Fundir a página de geração com a página “Meus Currículos”.
- Criar um modal de geração dentro da página principal de Currículos.
- Após a geração, atualizar a lista de currículos e destacar o novo currículo gerado.
- Deixar as ações principais visíveis em cada currículo:
  - Visualizar;
  - Editar;
  - Baixar PDF;
  - Gerar nova versão, caso essa lógica exista.
- Mover histórico de pagamentos para Conta/Configurações.
- Criar modal simples para compra de créditos.
- Criar estado de “processando pagamento” após checkout e botão “Atualizar créditos”.
- Simplificar a navegação principal.

### Sobre remover o nav

Faz sentido remover ou simplificar o nav temporariamente, desde que o usuário ainda consiga acessar com clareza:

```text
Currículos
Conta / Configurações
Créditos disponíveis
```

Uma navegação mínima pode ser suficiente:

```text
[Applin]                         [Créditos: 2] [Conta]
```

### Objetivo

- Reduzir fricção de navegação.
- Centralizar criação, edição e download de currículos.
- Reforçar a percepção de que o currículo gerado é um ativo salvo e reutilizável.
- Aumentar a chance de o usuário voltar, editar e baixar o currículo.

### Cuidados

Esta melhoria não deve atrasar a validação do funil principal. O objetivo não é redesenhar todo o produto, mas simplificar a jornada para que o usuário entenda melhor onde criar, encontrar e baixar seus currículos.

---

## 5.5 Prioridade 5 — Landing page, copy e FAQ para aquisição e conversão

A baixa tração com leads frios pode ter relação com a forma de divulgação. Um texto simples em grupos tende a converter pouco, principalmente quando a pessoa ainda não entendeu rapidamente a dor, a promessa e o resultado esperado.

Por isso, faz sentido reaproveitar o código antigo/desativado de landing page, copywriting e FAQ, desde que o material seja revisado e usado com foco em conversão.

### Objetivo da landing page

Responder rapidamente:

```text
O que é?
Para quem é?
Qual dor resolve?
Como funciona?
Por que eu deveria confiar?
O que eu ganho?
Como começo?
```

### Estrutura recomendada

```text
Hero:
Crie um currículo adaptado para a vaga em minutos

Subheadline:
Envie seu currículo atual, cole a descrição da vaga e receba uma versão moderna, bem formatada e otimizada para ATS.

CTA principal:
Gerar currículo grátis

Como funciona:
1. Envie seu currículo atual
2. Cole a descrição da vaga
3. Revise a versão gerada pela IA
4. Baixe em PDF e use na candidatura

Benefícios:
- Currículo adaptado para a vaga
- Formato moderno e profissional
- Estrutura amigável para ATS
- Edição antes do download
- Geração rápida com IA

Confiança:
- Você pode revisar e editar tudo antes de baixar
- A IA não deve inventar experiências; ela reorganiza e melhora o que você informa
- Ideal para estágio, júnior e profissionais em busca de recolocação

FAQ:
- O que é ATS?
- A IA inventa informações?
- Posso editar depois?
- Posso baixar em PDF?
- Como funcionam os créditos?
```

### FAQ público e ajuda contextual

Separar dois tipos de ajuda:

```text
FAQ público na landing page
Objetivo: converter visitantes e reduzir dúvidas antes do cadastro.

Ajuda contextual dentro do app
Objetivo: destravar o usuário durante a geração, edição e download.
```

Dentro do app, pode existir um botão discreto com ícone “?” abrindo um modal com orientações curtas:

```text
Como criar um bom currículo?
O que colocar na descrição da vaga?
Como revisar o resultado?
Como baixar meu PDF?
Como funcionam os créditos?
```

### Limpeza de código morto

Aproveitar essa etapa para revisar o material antigo:

```text
Reaproveitar o que ajuda aquisição, confiança ou conversão.
Remover o que está obsoleto, duplicado ou sem uso claro.
```

### Objetivo

- Melhorar conversão de leads frios.
- Comunicar a proposta de valor antes do cadastro.
- Reduzir dúvidas sobre ATS, IA, edição, créditos e download.
- Evitar acúmulo de código morto no front.

---

## 5.6 Prioridade 6 — Organização técnica do projeto, monorepo e CI/CD da API

Esta melhoria faz sentido como fundação técnica do próximo ciclo, porque a estrutura atual já está gerando fricção operacional: front, API, infra, documentação, imagens e arquivos auxiliares aparecem misturados na raiz do repositório. Além disso, o frontend já está publicado na Vercel com deploy automático em push na `main`, enquanto a API está em uma VPS separada e ainda precisa de um fluxo de deploy mais previsível.

A decisão recomendada é **não separar imediatamente em múltiplos repositórios**. Para o estágio atual do MVP, a melhor relação custo/benefício é reorganizar o projeto como um **monorepo estruturado**, com deploys independentes por pasta.

### Contexto atual observado

Estrutura aproximada atual:

```text
api/
docs/
front/
image/
infra/
.codex
.env.example
.gitignore
applin.postman_collection
CLAUDE
docker-compose
README
```

Problemas percebidos:

- A raiz mistura aplicação, infraestrutura, documentação, assets, arquivos de agentes e arquivos operacionais.
- Alterações de frontend podem acabar gerando necessidade de atualização desnecessária na VPS da API.
- Existem arquivos duplicados ou ambíguos, como `.env.example` e `README` em mais de um contexto.
- O `docker-compose` parece estar fora do lugar se seu uso principal for API.
- A pasta `image` não tem responsabilidade clara: pode ser asset do front, imagem de documentação ou código morto.
- A API ainda não tem CI/CD maduro, enquanto o front já possui deploy automático pela Vercel.

### Decisão recomendada

Organizar o repositório como monorepo:

```text
applin/
├── apps/
│   ├── api/
│   └── web/
│
├── infra/
│   └── terraform/
│
├── docs/
│   ├── planning/
│   ├── product/
│   ├── api/
│   └── decisions/
│
├── tools/
│   └── postman/
│
├── assets/ ou docs/assets/
│
├── .github/
│   └── workflows/
│       ├── api-deploy.yml
│       └── terraform-plan.yml
│
├── .env.example, opcional e mínimo
├── .gitignore
└── README.md
```

Mapeamento sugerido:

| Item atual | Destino recomendado | Observação |
|---|---|---|
| `api/` | `apps/api/` | Backend/API NestJS ou equivalente |
| `front/` | `apps/web/` | Frontend usado pela Vercel |
| `infra/` | `infra/terraform/` | Infraestrutura versionada |
| `docs/` | `docs/` | Separar planejamento, produto, API e decisões |
| `image/` | `apps/web/public/images/` ou `docs/assets/images/` | Manter apenas se houver uso real |
| `applin.postman_collection` | `tools/postman/` | Ferramenta auxiliar de API |
| `docker-compose` | `apps/api/docker-compose.yml` ou `deploy/api/docker-compose.prod.yml` | Se for usado pela API, não deve ficar solto na raiz |
| `.env.example` | `apps/api/.env.example`, `apps/web/.env.example`, `infra/terraform/.env.example` | Separar variáveis por contexto |
| `README` | `README.md` raiz + READMEs específicos | Documentar visão geral e execução local |
| `.codex` / `CLAUDE` | `.ai/`, raiz ou remoção | Manter na raiz apenas se a ferramenta exigir |

### Deploy recomendado

Frontend:

```text
Push na main
→ Vercel detecta mudança
→ Root Directory: apps/web
→ build/deploy do frontend
```

API:

```text
GitHub Actions
→ build Docker image
→ push para GHCR
→ SSH na VPS
→ docker compose pull
→ docker compose up -d
```

Infra:

```text
Mudanças em infra/terraform/**
→ GitHub Actions executa terraform fmt/validate/plan
→ apply manual ou controlado
```

### Por que usar GHCR + Docker Compose na VPS para API

Essa estratégia é melhor do que simplesmente fazer `git pull` na VPS porque:

- A VPS não precisa buildar o projeto do zero a cada deploy.
- O artefato implantado é uma imagem versionada.
- O rollback fica mais simples, pois é possível voltar para uma tag anterior.
- A API fica mais isolada do estado local da VPS.
- O deploy passa a ser mais previsível.
- Alterações no front não disparam deploy da API se o workflow usar filtro por path.

### Workflow por path

O deploy da API deve rodar apenas quando houver mudança em:

```text
apps/api/**
.github/workflows/api-deploy.yml
deploy/api/**, se existir
```

Alterações em `apps/web/**` devem continuar sendo responsabilidade da Vercel e não devem acionar deploy da API.

### Estrutura sugerida para produção da API

No repositório:

```text
apps/api/
├── Dockerfile
├── package.json
├── src/
├── .env.example
└── README.md

deploy/api/
├── docker-compose.prod.yml
└── README.md
```

Na VPS:

```text
/opt/applin-api/
├── docker-compose.yml
├── .env
└── scripts/
    └── deploy.sh, opcional
```

O arquivo `.env` real deve ficar somente na VPS ou em secret manager. Ele não deve ser versionado.

### Segredos necessários no GitHub Actions

Sugestão inicial:

```text
GHCR_TOKEN ou uso de GITHUB_TOKEN com packages:write
VPS_HOST
VPS_USER
VPS_PORT
VPS_SSH_KEY
API_DEPLOY_PATH
```

Dependendo da estratégia de autenticação do GHCR na VPS, também pode ser necessário:

```text
GHCR_USERNAME
GHCR_READ_TOKEN
```

### Critérios de aceite

- Frontend roda localmente a partir de `apps/web`.
- API roda localmente a partir de `apps/api`.
- Vercel usa `apps/web` como Root Directory.
- Mudanças em `apps/web/**` não disparam deploy da API.
- Mudanças em `apps/api/**` disparam build da imagem Docker e deploy da API.
- A imagem Docker da API é publicada no GHCR.
- A VPS executa `docker compose pull` e `docker compose up -d` no deploy.
- O `docker-compose` da API não fica solto e ambíguo na raiz.
- Variáveis de ambiente são separadas por contexto e secrets não são versionados.
- `README.md` da raiz explica a estrutura geral.
- `apps/api/README.md` explica execução local, Docker e deploy.
- `apps/web/README.md` explica execução local e deploy Vercel.
- `infra/terraform/README.md` explica validação e aplicação da infra.

### Cuidados

Esta etapa deve resolver a confusão atual e preparar as próximas alterações, mas não deve virar uma migração excessiva. O objetivo é deixar o projeto limpo o suficiente para evoluir o MVP com segurança, sem atrasar a próxima rodada de validação.

---

## 5.7 Prioridade 7 — Polling, créditos e sincronização de pagamento

Esta melhoria entra como prioridade técnica do ciclo atual porque reduz ruído nos logs, evita chamadas desnecessárias à API, protege custos futuros no DynamoDB e melhora a experiência de compra de créditos.

A análise detalhada dos logs indicou três problemas principais:

- O endpoint `/users/me/credits` foi chamado em intervalos fixos de aproximadamente 5 segundos em alguns momentos.
- Houve rajadas de `401 Unauthorized` em `/auth/me` e `/users/me/credits`, sugerindo chamadas recorrentes mesmo sem sessão válida.
- O webhook do Mercado Pago registrou `Payment not found`, possivelmente por delay entre a notificação e a disponibilidade do pagamento na API do provedor.

### Objetivo

Reduzir polling desnecessário e tornar o fluxo de atualização de créditos mais confiável, principalmente após checkout.

### Escopo recomendado para o MVP

O objetivo agora não é implementar WebSocket ou SSE imediatamente. Para o estágio atual, o melhor caminho é tornar o polling mais inteligente e contextual.

Prioridades imediatas:

1. Parar qualquer polling ao receber `401 Unauthorized`.
2. Substituir polling fixo por backoff progressivo.
3. Ativar polling mais frequente apenas em momentos críticos, como retorno de checkout.
4. Exibir estado de “processando pagamento” após compra.
5. Adicionar retry no webhook do Mercado Pago para `Payment not found`.

### 5.7.1 Parar polling após `401 Unauthorized`

Quando o frontend receber `401` em `/auth/me`, `/users/me/credits` ou qualquer endpoint protegido usado em polling, ele deve interromper imediatamente chamadas recorrentes.

O polling só deve ser retomado após um evento claro de login bem-sucedido.

Critérios de aceite:

- Ao receber `401`, o polling é interrompido.
- Timers/intervals ativos são limpos.
- O frontend diferencia sessão expirada de erro inesperado.
- Nenhuma chamada recorrente protegida continua após logout ou sessão inválida.
- Após login válido, o polling pode ser reativado normalmente.

### 5.7.2 Backoff progressivo no polling de créditos

Substituir polling fixo de 5 segundos por uma estratégia progressiva.

Estratégia sugerida:

```text
consulta imediata
→ 5s
→ 10s
→ 20s
→ 30s
→ 60s
→ estabilizar em 60s ou pausar após timeout
```

O ciclo deve reiniciar apenas quando ocorrer uma ação relevante:

- Login bem-sucedido.
- Compra iniciada.
- Retorno do checkout.
- Consumo de crédito.
- Reembolso de crédito.
- Clique manual em “Atualizar créditos”.

Critérios de aceite:

- Usuário parado na tela não gera chamadas a cada 5 segundos indefinidamente.
- Polling é mais frequente apenas durante momentos críticos.
- Não existem múltiplos timers simultâneos para o mesmo recurso.
- O polling é cancelado ao desmontar componentes ou trocar de tela.
- Existe fallback manual para atualizar créditos.

### 5.7.3 Estado de “processando pagamento” após checkout

Quando o usuário iniciar compra ou retornar do checkout, a interface deve mostrar uma mensagem clara de processamento.

Texto sugerido:

```text
Estamos processando seu pagamento.
Se ele já foi aprovado, seus créditos aparecerão em instantes.
```

A interface também deve oferecer uma ação manual:

```text
[Atualizar créditos]
```

Critérios de aceite:

- Usuário entende que os créditos podem levar alguns instantes para aparecer.
- O sistema inicia polling temporário com backoff após checkout.
- O estado desaparece após créditos atualizados, timeout ou erro de sessão.
- O usuário pode atualizar créditos manualmente.

### 5.7.4 Retry no webhook do Mercado Pago

O erro `Payment not found` não deve ser tratado imediatamente como falha definitiva. Ele pode ser transitório.

Estratégia sugerida:

```text
Webhook recebido
→ buscar pagamento no Mercado Pago
→ se Payment not found, agendar retry em 10s
→ se falhar, retry em 30s
→ se falhar, retry em 60s
→ se continuar falhando, registrar falha final rastreável
```

Critérios de aceite:

- `Payment not found` gera retry controlado.
- Logs estruturados mostram cada tentativa.
- O processamento é idempotente.
- O mesmo pagamento não credita o usuário mais de uma vez.
- A falha final fica rastreável para análise manual.

### 5.7.5 Decisão sobre SSE/WebSocket

SSE ou WebSocket devem ficar como evolução futura, não como prioridade imediata.

SSE pode fazer sentido quando:

- O volume de usuários aumentar.
- O polling começar a gerar custo relevante no DynamoDB.
- O produto tiver mais eventos em tempo real.
- A geração de currículo se tornar assíncrona com atualização de status.
- O fluxo de pagamento exigir feedback instantâneo.

Por enquanto, polling com backoff, parada em `401` e retry no webhook resolvem a maior parte do problema com menor complexidade.

---

## 5.8 Prioridade 8 — Melhorar adaptação da IA para a vaga

Feedback recebido:

> O currículo foi reorganizado, mas não focou tanto no que a vaga pediu.

### Recomendações

A IA deve priorizar:

- Experiências e projetos mais alinhados à vaga.
- Palavras-chave relevantes da descrição da vaga.
- Reorganização do resumo profissional conforme o cargo.
- Destaque de tecnologias presentes na vaga, quando existirem de verdade no currículo original.
- Não inventar experiências ou habilidades.
- Não forçar tecnologias que o usuário não possui.
- Explicar o que foi alterado.

### Regra importante

A IA deve adaptar sem mentir.

Exemplo:

Se a vaga pede C# e o usuário só tem Java, a IA não deve inventar experiência com C#. Ela pode:

- Destacar experiência com backend.
- Destacar orientação a objetos.
- Destacar APIs REST.
- Sugerir que o usuário adicione C# apenas se tiver conhecimento real.

---

## 6. Funcionalidade recomendada: análise currículo vs vaga

Essa pode ser uma das features mais importantes para aumentar confiança e percepção de valor.

### Proposta

Após o usuário enviar currículo e descrição da vaga, exibir uma análise como:

```text
Compatibilidade com a vaga: 68%

Pontos fortes:
- Experiência com Java
- Projetos backend
- Conhecimento em APIs REST

Pontos ausentes ou fracos:
- A vaga pede C#, mas seu currículo destaca Java
- A vaga menciona SQL Server, mas seu currículo não cita isso
- Faltam evidências claras de experiência com testes

Sugestões:
- Destacar projetos com APIs REST
- Adicionar tecnologias relacionadas se forem reais
- Ajustar o resumo profissional para a vaga
```

### Benefícios

- O usuário entende o que está ruim no currículo atual.
- O usuário entende por que vale a pena gerar uma nova versão.
- O usuário confia mais no currículo gerado.
- A plataforma deixa de ser apenas “geradora de currículo bonito” e vira uma ferramenta de melhoria para candidatura.

### Possível posicionamento

Em vez de posicionar apenas como:

```text
Crie um currículo moderno com IA
```

Testar:

```text
Compare seu currículo com uma vaga e gere uma versão adaptada para aumentar suas chances de entrevista.
```

---

## 7. Instrumentação de métricas

Atualmente, os e-mails enviados e conversas dão uma visão parcial. É necessário instrumentar eventos para entender o funil real.

### Eventos mínimos recomendados

```text
visitou_site
criou_conta
confirmou_email
iniciou_curriculo
enviou_curriculo_original
enviou_descricao_vaga
clicou_gerar
confirmou_consumo_credito
geracao_iniciada
geracao_concluida
geracao_falhou
visualizou_preview
clicou_editar
salvou_edicao
clicou_baixar_pdf
download_concluido
download_falhou
gerou_link_compartilhavel
tentou_comprar_credito
compra_concluida
compra_falhou
```

### Métricas principais

| Métrica | O que indica |
|---|---|
| Visitante → cadastro | Interesse inicial |
| Cadastro → geração | Clareza da proposta |
| Geração iniciada → geração concluída | Robustez técnica |
| Geração concluída → edição | Necessidade de ajustes |
| Geração concluída → download PDF | Valor percebido |
| Download PDF → uso real | Confiança |
| Uso real → nova geração | Retenção |
| Tentativa de compra | Disposição de pagar |
| Compra concluída | Validação comercial |

### Métrica mais importante agora

```text
geracao_concluida → download_concluido
```

Se essa taxa for baixa, investigar:

- O CTA está claro?
- O download funciona?
- O usuário entendeu o valor?
- O usuário estava em contexto real de candidatura?
- O usuário confiou no resultado?


### 7.1 Baseline inicial extraído dos logs da API

Para a próxima rodada, usar os dados abaixo como baseline inicial do MVP:

| Métrica | Baseline observado | Meta/próxima leitura |
|---|---:|---|
| Gerações concluídas | 6 | Aumentar amostra com público em busca real de vaga |
| Tentativas de geração com erro | 4 | Reduzir erros por input incompatível e melhorar mensagens |
| Downloads confirmados | 3 | Aumentar conversão geração concluída → download |
| Conversão geração → download | Aproximadamente 50% | Validar se melhora após CTA e fluxo pós-geração |
| Intenções de checkout | 4 | Medir checkout iniciado → compra concluída |
| Chamadas de preview | Frequentes | Entender se revisão leva a edição/download |

### 7.2 Novos eventos recomendados após análise dos logs

Além dos eventos mínimos, adicionar eventos mais específicos para separar falha técnica, fricção de UX e intenção comercial:

```text
arquivo_curriculo_upload_iniciado
arquivo_curriculo_upload_concluido
arquivo_curriculo_parse_iniciado
arquivo_curriculo_parse_concluido
arquivo_curriculo_parse_falhou
job_description_colada
job_description_excedeu_limite
job_description_normalizada
preview_html_gerado
preview_html_falhou
botao_download_visualizado
clicou_baixar_pdf
download_url_gerada
download_url_falhou
download_concluido
auth_me_401
polling_creditos_iniciado
polling_creditos_backoff_aplicado
polling_creditos_interrompido_401
polling_creditos_timeout
polling_creditos_atualizado
checkout_iniciado
checkout_retorno_detectado
pagamento_processando_exibido
checkout_falhou
webhook_pagamento_recebido
webhook_pagamento_processado
webhook_pagamento_retry_agendado
webhook_pagamento_falhou
acesso_recurso_negado
```

### 7.3 Perguntas que os logs devem responder na próxima rodada

```text
Dos usuários que visualizaram o preview, quantos visualizaram o botão de download?
Dos que visualizaram o botão, quantos clicaram?
Dos que clicaram, quantos concluíram o download?
Quantas falhas de geração vieram de PDF incompatível?
Quantos usuários colam descrições de vaga acima do limite?
Quantas intenções de checkout viram compra concluída?
Quantas chamadas de créditos por usuário/sessão ocorrem em média?
Quantos pollings foram interrompidos corretamente após 401?
Quantos webhooks precisaram de retry antes de creditar o usuário?
```

---

## 8. Próxima rodada de validação

### Objetivo

Validar se pessoas procurando vaga realmente baixam e usam o currículo.

### Público

Selecionar aproximadamente 15 pessoas que estejam:

- Procurando estágio, vaga júnior ou primeira vaga tech.
- Com uma vaga real em mente.
- Com intenção de se candidatar nos próximos dias.

Evitar misturar com pessoas que só querem testar por curiosidade.

### Tarefa para cada pessoa

```text
1. Entrar na plataforma
2. Enviar ou colar currículo atual
3. Colar descrição de uma vaga real
4. Gerar currículo
5. Editar se quiser
6. Baixar PDF
7. Dizer se usaria para se candidatar
8. Se usar, avisar se enviou para a vaga
```

### Critério de sucesso inicial

De 15 pessoas:

```text
- 10 geram currículo
- 7 baixam o PDF
- 5 dizem que usariam em vaga real
- 2 ou 3 demonstram intenção real de pagar ou pedem mais créditos
```

Esses números não precisam ser perfeitos, mas servem como referência inicial.

---

## 9. Roteiro de entrevista pós-uso

Evitar perguntar apenas:

```text
Gostou?
```

Essa pergunta tende a gerar respostas educadas e pouco úteis.

### Perguntas recomendadas

```text
Você está procurando vaga atualmente ou só testou por curiosidade?
```

```text
Você usaria esse currículo para se candidatar a uma vaga real hoje?
```

```text
O currículo gerado ficou melhor que o seu currículo atual? Por quê?
```

```text
Você confiaria em enviar esse currículo para uma empresa?
```

```text
O que te impediria de usar esse currículo em uma candidatura real?
```

```text
Você conseguiu encontrar facilmente o botão de baixar PDF?
```

```text
Você entendeu o que a IA melhorou no seu currículo?
```

```text
O currículo pareceu realmente adaptado para a vaga ou apenas reorganizado?
```

```text
Você pagaria para gerar mais currículos adaptados para vagas diferentes?
```

```text
Qual modelo de pagamento faria mais sentido para você: créditos, assinatura ou pacote?
```

### Pergunta mais importante

```text
O que faltou para você usar esse currículo em uma candidatura real?
```

---

## 10. Estratégia de aquisição para novos testes

A primeira divulgação em texto simples para grupos técnicos gerou pouca tração em leads frios. Isso não significa necessariamente que não existe demanda; pode significar que a mensagem, o canal ou o momento não estavam adequados.

### Evitar mensagem genérica

Evitar:

```text
Criei uma ferramenta de currículo com IA, testem aí.
```

### Testar mensagem com intenção clara

Usar uma copy mais específica:

```text
Está se candidatando para vaga de estágio, júnior ou dev?

Criei uma ferramenta que pega seu currículo atual + a descrição de uma vaga e gera uma versão mais bem formatada, moderna e adaptada para ATS.

Estou liberando alguns testes grátis para validar.

A ideia é simples:
1. Você cola seu currículo atual
2. Cola a descrição da vaga
3. A ferramenta gera um currículo adaptado para aquela vaga
4. Você edita se quiser
5. Você baixa em PDF

Quero feedback principalmente de quem pretende usar o currículo em uma candidatura real.
```

### Canais recomendados

- Grupos de estágio.
- Grupos de vagas júnior.
- Comunidades de devs iniciantes.
- LinkedIn com antes/depois.
- Reddit.
- Twitter/X com demonstração visual.
- TikTok/Reels mostrando o fluxo.
- Faculdades, centros acadêmicos e grupos de alunos.

### Conteúdo recomendado

Produto visual precisa de demonstração visual.

Exemplo de post:

```text
Peguei um currículo genérico + uma vaga de dev júnior e gerei uma versão adaptada para ATS.

Antes:
- Currículo genérico
- Pouco alinhado com a vaga
- Experiências mal priorizadas

Depois:
- Resumo adaptado
- Palavras-chave relevantes
- Estrutura mais clara
- PDF pronto para candidatura

Estou liberando testes grátis para quem está aplicando para vagas reais.
```

---

## 11. Roadmap sugerido

O roadmap abaixo inclui as novas melhorias estruturais sem perder o foco principal da validação: fazer o usuário gerar, entender valor, baixar PDF, usar em candidatura real e eventualmente pagar.

## 11.0 Pré-semana — Organização mínima da base técnica

Objetivo: reduzir confusão do projeto antes de mexer em fluxos críticos, sem transformar isso em uma migração longa.

Decisão recomendada:

```text
Manter monorepo, mas reorganizar em apps/web, apps/api, infra/terraform, docs e tools.
Não separar em múltiplos repositórios neste momento.
```

Tarefas:

- Mapear estrutura atual de front, API, infra, docs, imagens e arquivos auxiliares.
- Mover `front/` para `apps/web/`.
- Mover `api/` para `apps/api/`.
- Organizar `infra/` como `infra/terraform/`.
- Mover coleção Postman para `tools/postman/`.
- Avaliar pasta `image/` e mover apenas assets realmente usados.
- Mover `docker-compose` para o contexto correto da API ou para `deploy/api/`.
- Separar `.env.example` por contexto: web, API e Terraform.
- Atualizar Vercel para usar `apps/web` como Root Directory.
- Criar CI/CD da API com o fluxo: build Docker image → push GHCR → SSH na VPS → `docker compose pull` → `docker compose up -d`.
- Configurar workflow da API com filtro por path para não disparar deploy quando houver apenas alteração no front.
- Criar ou atualizar READMEs da raiz, web, API, infra e deploy.
- Remover código morto óbvio somente quando houver segurança de que não será reaproveitado.

Critério de corte:

> Esta etapa deve preparar a implementação, não atrasar a próxima rodada de validação. Se a migração começar a crescer demais, priorizar apenas `apps/web`, `apps/api`, Vercel Root Directory e CI/CD básico da API.

## 11.1 Semana 1 — Ajuste do funil crítico e reorganização do app

Objetivo: garantir que o usuário consiga criar, entender, encontrar, editar e baixar currículos com clareza.

Tarefas:

- Corrigir botão de download.
- Deixar CTA “Baixar currículo em PDF” evidente.
- Adicionar instruções na aba de download.
- Adicionar seção “O que foi melhorado”.
- Adicionar confirmação antes de consumir crédito.
- Tratar erro de input incompatível.
- Corrigir ou contornar erro de parsing de PDF com `bad XRef entry`.
- Aumentar limite da descrição da vaga ou aplicar normalização/trim inteligente.
- Instrumentar eventos básicos do funil.
- Verificar logs de geração com falha.
- Investigar chamadas 401 em `/auth/me` e reduzir polling/ruído desnecessário.
- Parar polling de endpoints protegidos ao receber `401 Unauthorized`.
- Substituir polling fixo de créditos por backoff progressivo.
- Garantir cleanup de timers/intervals no frontend.
- Reorganizar a página principal para “Currículos”.
- Fundir geração com “Meus Currículos” usando modal de geração.
- Mover histórico de pagamentos para Conta/Configurações.
- Criar modal simples para compra de créditos.
- Criar estado de “processando pagamento” após checkout e botão “Atualizar créditos”.
- Simplificar ou remover o nav principal temporariamente, mantendo acesso claro a Currículos e Conta.

## 11.2 Semana 2 — Landing page, FAQ e nova aquisição

Objetivo: melhorar a conversão de leads frios e comunicar melhor a proposta de valor antes do cadastro.

Tarefas:

- Reativar/refatorar landing page com copy assertiva.
- Criar CTA principal “Gerar currículo grátis”.
- Adicionar seção “Como funciona”.
- Adicionar benefícios e seção de confiança.
- Adicionar FAQ público.
- Criar ajuda contextual dentro do app com botão “?”.
- Remover código antigo/desativado que não será usado.
- Criar material de divulgação com antes/depois e foco em vaga real.

## 11.3 Semana 3 — Nova validação com público certo

Objetivo: testar com pessoas em busca real de vaga.

Tarefas:

- Selecionar 15 pessoas buscando vaga.
- Exigir uso com vaga real.
- Rodar testes assistidos com 3 a 5 pessoas.
- Coletar métricas de geração, edição e download.
- Entrevistar usuários após uso.
- Verificar se usaram em candidatura real.

## 11.4 Semana 4 — Melhorar confiança, adaptação e monetização

Objetivo: aumentar confiança no currículo gerado e iniciar teste de pagamento com usuários que perceberam valor.

Tarefas:

- Melhorar prompt da IA.
- Adicionar análise currículo vs vaga.
- Mostrar pontos fortes, lacunas e sugestões.
- Mostrar explicação das melhorias aplicadas.
- Testar nova proposta de valor.
- Testar compra de créditos.
- Testar pacotes simples.
- Medir tentativa de compra.
- Medir compra concluída.
- Tornar webhook do Mercado Pago resiliente a atraso de disponibilidade do pagamento, com retry controlado.
- Medir redução de chamadas de polling por sessão após backoff e parada em `401`.
- Perguntar preço aceitável.
- Oferecer mais créditos a quem baixou e usou.

---

## 12. Backlog priorizado

| Prioridade | Item | Categoria | Motivo |
|---|---|---|---|
| Alta | Melhorar CTA de download | Produto/UX | Gargalo central observado |
| Alta | Corrigir download PDF/link | Produto/UX | Valor final depende disso |
| Alta | Confirmar consumo de crédito | Produto/Confiança | Feedback direto e melhora confiança |
| Alta | Instrumentar eventos | Dados | Necessário para medir funil real |
| Alta | Parar polling após `401 Unauthorized` | Engenharia/Auth | Evita chamadas inúteis e ruído em sessão inválida |
| Alta | Aplicar backoff no polling de créditos | Engenharia/Performance | Reduz carga na API e leituras desnecessárias no DynamoDB |
| Alta | Estado de processando pagamento após checkout | Produto/Billing | Reduz ansiedade e melhora percepção de confiabilidade |
| Alta | Melhorar webhook Mercado Pago com retry | Engenharia/Billing | Evita falha por delay do provedor e melhora liberação de créditos |
| Alta | Tratar input incompatível | Produto/Confiabilidade | Evita geração ruim |
| Alta | Corrigir parsing de PDF com `bad XRef entry` | Produto/Confiabilidade | Erro bloqueou 4 tentativas de um mesmo usuário |
| Alta | Aumentar/normalizar limite da descrição da vaga | Produto/UX/API | Vários erros 400 por limite de 4.000 caracteres |
| Alta | Tornar botão de download fixo ou muito visível no preview | Produto/UX | Logs mostram muito preview e menos download |
| Alta | Reorganizar app em torno da página Currículos | Produto/UX | Centraliza criação, edição e download |
| Alta | Criar modal de geração dentro de Currículos | Produto/UX | Reduz fragmentação do fluxo |
| Alta | Landing page com copy assertiva | Aquisição/Conversão | Necessário para testar leads frios melhor |
| Alta | FAQ público e ajuda contextual | Conversão/Suporte | Reduz dúvidas e aumenta confiança |
| Alta | Organizar monorepo em `apps/web`, `apps/api`, `infra/terraform`, `docs` e `tools` | Engenharia | Reduz confusão antes de novas refatorações e evita deploy desnecessário da API |
| Alta | Configurar Vercel com Root Directory `apps/web` | DevOps/Frontend | Garante deploy independente do front após reorganização |
| Alta | Criar CI/CD da API com Docker + GHCR + SSH + Docker Compose | Engenharia/DevOps | Padroniza deploy da API na VPS e evita atualização manual |
| Média-alta | Criar validação Terraform por path | Engenharia/Infra | Evita mexer na infra sem validação mínima |
| Média | Mostrar “o que foi melhorado” | Produto/Confiança | Aumenta percepção de valor |
| Média | Instruções pós-geração | Produto/Ativação | Conduz usuário ao uso real |
| Média | Análise currículo vs vaga | Produto/Diferenciação | Aumenta confiança e diferenciação |
| Média | Melhorar prompt de adaptação | IA/Produto | Feedback direto de usuário |
| Média | Modal de compra de créditos | Monetização | Simplifica compra sem dispersar navegação |
| Baixa | Novos modelos visuais | Produto | Útil, mas não é o gargalo principal |
| Baixa | Features avançadas | Produto | Evitar antes de validar demanda |

---

## 13. Prompts otimizados para agentes de código

Os prompts abaixo podem ser usados com agentes como Codex, Gemini CLI ou outros agentes de desenvolvimento. Ajuste nomes de arquivos, stack e padrões do projeto conforme necessário.

---

### Prompt 1 — Mapear fluxo atual de geração e download

```text
Você é um agente de engenharia de software atuando em um SaaS de geração de currículos com IA.

Objetivo:
Mapear o fluxo atual desde o envio do currículo e descrição da vaga até a geração, preview, edição e download/exportação do currículo.

Tarefas:
1. Inspecione a estrutura do projeto.
2. Identifique os componentes, páginas, rotas, handlers, server actions, APIs ou serviços envolvidos no fluxo de geração de currículo.
3. Identifique onde ocorre o consumo de crédito.
4. Identifique onde ocorre a geração do PDF ou link de compartilhamento.
5. Identifique o componente responsável pelo botão de download/exportação.
6. Identifique se existe tracking/eventos já implementados.
7. Não altere código ainda.

Entregue:
- Um resumo do fluxo atual.
- Lista dos arquivos relevantes.
- Pontos de risco encontrados.
- Recomendações técnicas para implementar as próximas alterações.
```

---

### Prompt 2 — Melhorar CTA e aba de download/pós-geração

```text
Você é um agente de engenharia de software. Implemente melhorias no fluxo pós-geração de currículo.

Contexto do produto:
O SaaS gera um currículo adaptado para uma vaga a partir do currículo original do usuário e da descrição da vaga. Após a geração, usuários estão olhando o resultado, mas muitos não baixam o PDF. Alguns relataram que não viram onde baixar.

Objetivo:
Tornar o próximo passo pós-geração óbvio, aumentando a chance de o usuário comparar, confiar, editar e baixar o currículo.

Alterações desejadas:
1. Na tela/aba pós-geração, exibir o título:
   "Seu currículo está pronto"

2. Exibir instruções antes do download:
   - "Compare com seu currículo antigo"
   - "Confira se as informações estão corretas"
   - "Edite qualquer detalhe que queira personalizar"
   - "Use este currículo para se candidatar à vaga informada"

3. Adicionar uma mensagem de reforço de valor:
   "Este currículo foi adaptado com base na descrição da vaga enviada, priorizando clareza, palavras-chave relevantes e uma estrutura mais amigável para ATS."

4. Adicionar um bloco "O que foi melhorado" com itens:
   - "Organização das experiências"
   - "Adaptação para a vaga"
   - "Estrutura mais clara para recrutadores"
   - "Formatação compatível com leitura automatizada"

5. Tornar o botão principal de ação claramente visível com o texto:
   "Baixar currículo em PDF"

6. Manter ações secundárias:
   - "Editar currículo"
   - "Gerar nova versão"

Requisitos:
- Não quebrar o fluxo atual de edição.
- Não remover funcionalidades existentes sem necessidade.
- Preservar o design system atual do projeto.
- Garantir responsividade em desktop e mobile.
- O botão "Baixar currículo em PDF" deve executar o download real do PDF, não apenas gerar link.
- Se o projeto já tiver componente de Button, Card, Alert ou similar, reutilize.

Entregue:
- Código alterado.
- Lista dos arquivos modificados.
- Breve explicação das mudanças.
- Como testar manualmente.
```

---

### Prompt 3 — Adicionar confirmação antes de consumir crédito

```text
Você é um agente de engenharia de software. Implemente uma confirmação antes de consumir crédito na geração de currículo.

Contexto:
O produto usa créditos. Cada geração de currículo consome 1 crédito. Usuários sugeriram que deve haver uma confirmação antes de consumir crédito.

Objetivo:
Antes de iniciar a geração e consumir crédito, exibir uma confirmação clara para o usuário.

Comportamento esperado:
1. Quando o usuário clicar para gerar currículo, antes de chamar a geração, abrir modal/dialog de confirmação.
2. Se o usuário tiver crédito gratuito, exibir:
   "Você está usando seu crédito gratuito. Após gerar, você poderá editar e baixar o currículo em PDF."
3. Se o usuário estiver usando crédito pago, exibir:
   "Você está prestes a gerar um currículo adaptado para esta vaga. Isso consumirá 1 crédito."
4. Botões:
   - Primário: "Confirmar e gerar"
   - Secundário: "Cancelar"
5. Apenas após confirmar, chamar a função/API de geração e consumir o crédito.
6. Se cancelar, não consumir crédito e não iniciar geração.

Requisitos:
- Garantir que o crédito só seja consumido após confirmação.
- Evitar duplo clique ou geração duplicada.
- Se existir loading state, manter ou melhorar.
- Se existir tratamento de erro, preservar.
- Se o consumo de crédito acontece no backend, garantir que a API só seja chamada após confirmação no frontend.
- Não alterar regras de negócio de crédito sem necessidade.

Entregue:
- Código alterado.
- Arquivos modificados.
- Como testar os cenários:
  a) confirmar geração
  b) cancelar geração
  c) usuário sem créditos
  d) erro na geração
  e) duplo clique
```

---

### Prompt 4 — Corrigir e validar download PDF

```text
Você é um agente de engenharia de software. Investigue e corrija o fluxo de download do currículo em PDF.

Contexto:
Usuários relataram que não encontraram o botão de baixar PDF ou que o botão não funcionou corretamente. O valor final do produto depende de o usuário conseguir baixar o currículo em PDF.

Objetivo:
Garantir que o botão "Baixar currículo em PDF" baixe de fato um arquivo PDF do currículo gerado.

Tarefas:
1. Localize a implementação atual de exportação/download.
2. Verifique se ela baixa PDF, gera link, abre nova aba ou faz outra ação.
3. Corrija o comportamento para que o CTA principal baixe o PDF.
4. Adicione tratamento de erro claro se o PDF não puder ser gerado.
5. Garanta funcionamento em desktop e mobile.
6. Garanta que o nome do arquivo seja amigável, por exemplo:
   "curriculo-{nome-do-usuario}.pdf" ou "curriculo-adaptado.pdf".
7. Se houver link compartilhável, mantenha como ação secundária, não como CTA principal.

Mensagens recomendadas:
- Sucesso: "Download iniciado."
- Erro: "Não foi possível baixar o PDF agora. Tente novamente em alguns instantes."

Requisitos:
- Não quebrar preview e edição.
- Não substituir PDF por imagem.
- Verificar se o PDF contém o conteúdo final editado, não uma versão antiga.
- Evitar múltiplos downloads por duplo clique.

Entregue:
- Diagnóstico do problema encontrado.
- Código alterado.
- Arquivos modificados.
- Checklist de teste manual.
```

---

### Prompt 5 — Instrumentar eventos do funil

```text
Você é um agente de engenharia de software. Adicione instrumentação de eventos no funil principal do SaaS.

Contexto:
Precisamos medir o funil real do usuário para entender onde ele abandona: cadastro, geração, preview, edição, download e compra de créditos.

Objetivo:
Criar ou integrar um sistema de tracking de eventos para registrar ações importantes do usuário.

Eventos necessários:
- visitou_site
- criou_conta
- confirmou_email
- iniciou_curriculo
- enviou_curriculo_original
- enviou_descricao_vaga
- clicou_gerar
- confirmou_consumo_credito
- geracao_iniciada
- geracao_concluida
- geracao_falhou
- visualizou_preview
- clicou_editar
- salvou_edicao
- clicou_baixar_pdf
- download_concluido
- download_falhou
- tentou_comprar_credito
- compra_concluida
- compra_falhou

Tarefas:
1. Verifique se já existe ferramenta de analytics/event tracking no projeto.
2. Se existir, reutilize o padrão atual.
3. Se não existir, crie uma abstração simples de tracking, por exemplo trackEvent(name, properties).
4. Adicione propriedades úteis:
   - userId, se disponível
   - resumeId, se disponível
   - jobId ou generationId, se disponível
   - source, se disponível
   - errorCode em eventos de falha
   - timestamp, se necessário
5. Não registre dados sensíveis do currículo ou descrição da vaga em analytics.
6. Garanta que eventos de erro sejam disparados em blocos catch ou estados equivalentes.

Requisitos de privacidade:
- Não enviar conteúdo completo do currículo.
- Não enviar descrição completa da vaga.
- Não enviar dados pessoais sensíveis.
- Usar apenas IDs, status e metadados técnicos.

Entregue:
- Código alterado.
- Lista de eventos implementados.
- Arquivos modificados.
- Como validar que os eventos estão sendo disparados.
```

---

### Prompt 6 — Validar input de currículo e descrição de vaga

```text
Você é um agente de engenharia de software. Implemente validações para evitar geração de currículo com input inválido ou mal extraído.

Contexto:
Foi identificado pelo menos um caso em que o conteúdo do currículo ou descrição da vaga aparentemente não foi lido corretamente por incompatibilidade do conteúdo ou formato.

Objetivo:
Detectar inputs problemáticos antes de chamar a IA e orientar o usuário com mensagens claras.

Validações desejadas:
1. Currículo vazio ou com poucos caracteres extraídos.
2. PDF escaneado sem texto selecionável.
3. Arquivo em formato não suportado.
4. Descrição de vaga vazia ou curta demais.
5. Extração de texto com erro.
6. Currículo sem conteúdo mínimo detectável.

Mensagens recomendadas:
- "Não consegui ler corretamente este arquivo. Tente enviar um PDF com texto selecionável ou cole o conteúdo do currículo no campo abaixo."
- "A descrição da vaga parece muito curta. Cole a descrição completa para gerar um currículo mais bem adaptado."
- "Formato de arquivo não suportado. Envie PDF, DOCX ou cole o texto manualmente."

Requisitos:
- Não chamar a IA quando o input for claramente inválido.
- Não consumir crédito se a geração não for iniciada por input inválido.
- Registrar evento geracao_falhou ou input_invalido, se tracking existir.
- Exibir erro amigável no frontend.
- Logar erro técnico no backend para investigação.

Entregue:
- Código alterado.
- Arquivos modificados.
- Como testar com PDF válido, PDF escaneado, descrição curta e arquivo inválido.
```

---

### Prompt 7 — Melhorar prompt da IA para adaptação real à vaga

```text
Você é um agente de engenharia de software e prompt engineering. Melhore o prompt de geração de currículo com IA.

Contexto:
O produto recebe um currículo original e uma descrição de vaga. A IA deve gerar uma nova versão do currículo, moderna, bem formatada e ATS-friendly. Um feedback recebido foi que a IA reorganizou o currículo, mas não focou suficientemente no que a vaga pedia.

Objetivo:
Melhorar a adaptação do currículo à vaga sem inventar experiências, habilidades ou tecnologias.

Requisitos do comportamento da IA:
1. Analisar a descrição da vaga e extrair:
   - cargo alvo
   - senioridade
   - habilidades técnicas exigidas
   - habilidades desejáveis
   - responsabilidades principais
   - palavras-chave relevantes para ATS
2. Analisar o currículo original e identificar:
   - experiências reais
   - projetos reais
   - tecnologias mencionadas
   - formação
   - pontos fortes
   - lacunas em relação à vaga
3. Gerar currículo adaptado priorizando informações reais mais relevantes para a vaga.
4. Não inventar experiências, cargos, empresas, datas, certificações ou habilidades.
5. Se a vaga pedir uma tecnologia ausente no currículo, não adicionar como se o usuário soubesse. Apenas destacar competências transferíveis quando fizer sentido.
6. Melhorar clareza, objetividade e impacto dos bullets.
7. Usar linguagem profissional e direta.
8. Manter estrutura compatível com ATS.
9. Retornar também uma lista de melhorias aplicadas.

Formato de saída sugerido:
- Dados pessoais
- Resumo profissional
- Experiência
- Projetos
- Formação
- Competências
- Idiomas/certificações, se existirem
- Melhorias aplicadas
- Alertas ou lacunas, se existirem

Tarefas:
1. Localize onde está o prompt atual.
2. Preserve as regras de segurança e validação existentes.
3. Reescreva o prompt para cumprir os requisitos acima.
4. Se o output for JSON/schema, mantenha compatibilidade com o schema atual.
5. Adicione testes ou exemplos de entrada/saída, se o projeto suportar.

Entregue:
- Prompt antigo resumido.
- Prompt novo.
- Arquivos modificados.
- Possíveis riscos.
- Como testar com uma vaga que pede C# e um currículo que só tem Java.
```

---

### Prompt 8 — Criar análise currículo vs vaga

```text
Você é um agente de engenharia de software. Implemente uma funcionalidade de análise entre currículo e descrição da vaga.

Contexto:
Usuários sugeriram que seria útil receber feedback do currículo em relação à vaga. Isso pode aumentar a percepção de valor e confiança antes da geração/download.

Objetivo:
Criar uma análise que mostre compatibilidade, pontos fortes, lacunas e sugestões.

Comportamento esperado:
Após o usuário enviar currículo e descrição da vaga, gerar uma análise com:

1. Score de compatibilidade de 0 a 100.
2. Pontos fortes encontrados no currículo em relação à vaga.
3. Lacunas ou pontos fracos em relação à vaga.
4. Palavras-chave da vaga encontradas no currículo.
5. Palavras-chave relevantes ausentes.
6. Sugestões de melhoria sem inventar informações.

Exemplo de saída:
Compatibilidade com a vaga: 68%

Pontos fortes:
- Experiência com Java
- Projetos backend
- Conhecimento em APIs REST

Pontos ausentes ou fracos:
- A vaga pede C#, mas seu currículo destaca Java
- A vaga menciona SQL Server, mas seu currículo não cita isso
- Faltam evidências claras de experiência com testes

Sugestões:
- Destacar projetos com APIs REST
- Adicionar tecnologias relacionadas apenas se forem reais
- Ajustar o resumo profissional para a vaga

Requisitos:
- Não inventar habilidades do usuário.
- Não apresentar score como garantia de contratação.
- Usar linguagem clara e útil.
- Se possível, salvar a análise associada à geração.
- Exibir a análise antes ou depois da geração, conforme a arquitetura atual permitir.
- Não consumir crédito apenas para análise, a menos que a regra de produto diga o contrário.

Entregue:
- Código alterado.
- Arquivos modificados.
- Prompt usado para análise.
- Como testar.
```

---

### Prompt 9 — Criar checklist visual de teste manual

```text
Você é um agente de QA. Crie um checklist de teste manual para o fluxo principal do SaaS de currículos com IA.

Contexto:
O fluxo principal é: cadastro/login, envio de currículo, envio de descrição de vaga, confirmação de consumo de crédito, geração, preview, edição e download PDF.

Objetivo:
Criar um checklist objetivo para validar o MVP antes de nova rodada com usuários.

Cobrir cenários:
1. Cadastro novo.
2. Confirmação de e-mail.
3. Login.
4. Usuário com crédito grátis.
5. Usuário sem crédito.
6. Confirmação antes de consumir crédito.
7. Cancelamento antes de gerar.
8. Geração com currículo válido.
9. Geração com descrição de vaga válida.
10. Erro com PDF escaneado.
11. Erro com descrição curta.
12. Preview do currículo.
13. Edição do currículo.
14. Salvar edição.
15. Baixar PDF.
16. Validar se PDF contém edição final.
17. Evitar duplo clique em gerar.
18. Evitar duplo clique em baixar.
19. Compra de crédito.
20. Eventos de analytics disparados.

Entregue:
- Checklist em Markdown.
- Resultado esperado para cada cenário.
- Dados de teste sugeridos.
```


### Prompt 10 — Reorganizar front para página principal de Currículos

```text
Você é um agente de código atuando em um SaaS de criação de currículos com IA.

Objetivo:
Reorganizar o front para simplificar a navegação principal do app e concentrar a jornada do usuário na página de Currículos.

Contexto atual:
O app possui páginas separadas para:
- Geração de currículo
- Meus currículos
- Configurações
- Planos / histórico de pagamentos

Nova estrutura desejada:
- Página principal: Currículos
- Área de Conta/Configurações: dados da conta, créditos disponíveis e histórico de pagamentos
- Geração de novo currículo em um modal dentro da página de Currículos
- Compra de créditos em um modal simples
- Nav principal removido ou simplificado temporariamente

Tarefas:
1. Mapear as rotas atuais relacionadas a geração, meus currículos, configurações e planos.
2. Fundir a experiência de geração dentro da página de Currículos.
3. Criar botão “Criar novo currículo”.
4. Ao clicar, abrir modal com o formulário de geração.
5. Após gerar, atualizar a lista de currículos e destacar o currículo recém-criado.
6. Cada currículo deve ter ações claras:
   - Visualizar
   - Editar
   - Baixar PDF
   - Gerar nova versão, se já existir essa lógica
7. Mover histórico de pagamentos para Conta/Configurações.
8. Criar modal de compra de créditos acessível pela área de Conta ou pelo indicador de créditos.
9. Remover ou simplificar o nav, mantendo acesso mínimo a Currículos e Conta.
10. Garantir responsividade e não quebrar fluxos existentes.

Critérios de aceite:
- O usuário consegue criar um currículo a partir da página de Currículos.
- O usuário consegue ver currículos já gerados na mesma página.
- O usuário consegue baixar PDF com CTA claro.
- O usuário consegue acessar configurações e histórico de pagamento pela área de Conta.
- Nenhuma rota antiga crítica quebra sem redirect adequado.
- Código morto das páginas antigas é removido ou marcado para remoção segura.
```

---

### Prompt 11 — Reorganizar monorepo, Vercel e estrutura operacional

```text
Você é um agente de código/DevOps atuando no repositório de um SaaS chamado Applin.

Contexto:
O projeto atualmente possui frontend, API, infra, docs e arquivos auxiliares misturados na raiz do repositório. A estrutura observada inclui pastas como `api`, `front`, `infra`, `docs`, `image` e arquivos como `.env.example`, `applin.postman_collection`, `docker-compose`, `README`, `CLAUDE` e `.codex`.

O frontend já está hospedado na Vercel com deploy automático em push na branch `main`. A API está hospedada em uma VPS separada e ainda precisa de um processo de CI/CD mais previsível. Hoje, a organização do projeto causa confusão e pode levar a atualizações desnecessárias da API quando apenas o frontend muda.

Objetivo:
Reorganizar o projeto em um monorepo claro, mantendo deploys independentes para frontend, API e infraestrutura.

Estrutura desejada:
- `apps/web`: frontend atual
- `apps/api`: API atual
- `infra/terraform`: infraestrutura Terraform
- `docs`: documentação, planejamento e decisões
- `tools/postman`: coleção Postman
- `docs/assets` ou `apps/web/public/images`: imagens, apenas se realmente usadas
- `.github/workflows`: pipelines CI/CD
- `deploy/api`: arquivos de deploy da API, se fizer sentido separar do código da API

Tarefas:
1. Mapear a estrutura atual do projeto.
2. Mover a pasta `front` para `apps/web`.
3. Mover a pasta `api` para `apps/api`.
4. Organizar a pasta `infra` como `infra/terraform`, preservando funcionamento.
5. Avaliar a pasta `image`:
   - Se as imagens forem usadas pelo frontend, mover para `apps/web/public/images`.
   - Se forem imagens de documentação, mover para `docs/assets/images`.
   - Se não forem usadas, listar para remoção segura.
6. Mover `applin.postman_collection` para `tools/postman`.
7. Avaliar `.codex` e `CLAUDE`:
   - Se forem instruções úteis para agentes, manter na raiz se a ferramenta exigir ou mover para `.ai/`.
   - Se estiverem vazios ou obsoletos, listar para remoção.
8. Separar `.env.example` por contexto:
   - `apps/api/.env.example`
   - `apps/web/.env.example`
   - `infra/terraform/.env.example`, se aplicável
9. Mover `docker-compose` para o contexto correto:
   - `apps/api/docker-compose.yml`, se for usado para desenvolvimento/local da API.
   - `deploy/api/docker-compose.prod.yml`, se for usado para produção.
10. Atualizar imports, paths, scripts e referências quebradas após a movimentação.
11. Garantir que o frontend continue compatível com a Vercel usando Root Directory `apps/web`.
12. Criar ou atualizar README da raiz explicando:
   - Estrutura do monorepo
   - Como rodar frontend
   - Como rodar API
   - Como funciona deploy
   - Onde ficam docs, infra e tools
13. Criar ou atualizar READMEs específicos:
   - `apps/api/README.md`
   - `apps/web/README.md`
   - `infra/terraform/README.md`
   - `deploy/api/README.md`, se existir

Critérios de aceite:
- Frontend roda localmente a partir de `apps/web`.
- API roda localmente a partir de `apps/api`.
- Vercel pode usar `apps/web` como Root Directory.
- Mudanças em `apps/web/**` não exigem deploy da API.
- Terraform continua organizado e documentado.
- Não há arquivos duplicados de ambiente sem necessidade.
- Código morto e assets não utilizados são listados para remoção segura antes de exclusão.
- README da raiz explica claramente a nova estrutura.
```

---

### Prompt 11.1 — Criar CI/CD da API com Docker, GHCR e deploy via SSH na VPS

```text
Você é um agente DevOps atuando em uma API Node/NestJS hospedada em uma VPS.

Objetivo:
Criar um pipeline CI/CD para deploy automático da API em push na branch `main`, apenas quando houver mudanças na pasta `apps/api` ou nos arquivos de deploy da API.

Contexto:
O frontend está hospedado na Vercel e não deve acionar deploy da API. A API roda em uma VPS separada. O repositório será organizado como monorepo, com API em `apps/api`. A estratégia desejada é:

GitHub Actions
→ build Docker image
→ push para GHCR
→ SSH na VPS
→ docker compose pull
→ docker compose up -d

Tarefas:
1. Criar ou ajustar `apps/api/Dockerfile` para build de produção.
2. Criar `deploy/api/docker-compose.prod.yml` ou ajustar o compose existente para usar a imagem publicada no GHCR.
3. Criar workflow `.github/workflows/api-deploy.yml`.
4. Configurar gatilho do workflow:
   - branch `main`
   - paths:
     - `apps/api/**`
     - `deploy/api/**`
     - `.github/workflows/api-deploy.yml`
5. Antes do build da imagem, executar validações quando existirem scripts disponíveis:
   - install
   - lint
   - test
   - build
6. Fazer login no GHCR usando `GITHUB_TOKEN` ou secret apropriado.
7. Buildar imagem Docker da API.
8. Publicar imagem no GHCR com tags úteis, por exemplo:
   - `latest`
   - SHA do commit
9. Conectar na VPS via SSH usando secrets do GitHub Actions.
10. Na VPS, executar:
   - login no GHCR, se necessário
   - `cd` para o diretório de deploy da API
   - `docker compose pull`
   - `docker compose up -d`
   - comando de healthcheck ou verificação básica de status, se disponível
11. Garantir que secrets e `.env` reais não sejam versionados.
12. Documentar no README os secrets necessários e o fluxo de deploy.

Secrets esperados:
- `VPS_HOST`
- `VPS_USER`
- `VPS_PORT`
- `VPS_SSH_KEY`
- `API_DEPLOY_PATH`
- `GHCR_USERNAME`, se necessário
- `GHCR_READ_TOKEN`, se necessário para a VPS fazer pull

Critérios de aceite:
- Push alterando apenas `apps/web/**` não executa deploy da API.
- Push alterando `apps/api/**` executa pipeline da API.
- Pipeline falha se lint/test/build falhar, quando esses scripts existirem.
- Imagem Docker da API é publicada no GHCR.
- VPS atualiza a API usando `docker compose pull` e `docker compose up -d`.
- A API reinicia corretamente após o deploy.
- O deploy não depende de build manual dentro da VPS.
- README explica como configurar GHCR, secrets e deploy.
```

---

### Prompt 12 — Reativar landing page, copy e remover código morto

```text
Você é um agente de código frontend atuando em um SaaS de criação de currículos com IA.

Objetivo:
Reativar/refatorar a landing page com copy assertiva e remover código morto obsoleto.

Contexto:
Existe código antigo/desativado de landing page, copywriting e FAQ. Parte desse material pode ser útil para conversão, mas há risco de código morto acumulado.

Tarefas:
1. Localizar componentes, páginas, textos e seções antigas/desativadas relacionadas à landing page.
2. Avaliar o que ainda faz sentido reaproveitar.
3. Reativar ou refatorar a landing page com foco em conversão.
4. Estruturar a landing page com:
   - Hero claro
   - CTA “Gerar currículo grátis”
   - Como funciona
   - Benefícios
   - Seção de confiança
   - FAQ
   - CTA final
5. Remover componentes, textos e arquivos obsoletos que não serão usados.
6. Garantir que a landing page direcione corretamente para cadastro/login ou fluxo de geração.
7. Garantir responsividade mobile.
8. Evitar claims exagerados ou promessas não comprovadas.

Copy base:
Headline:
“Crie um currículo adaptado para a vaga em minutos”

Subheadline:
“Envie seu currículo atual, cole a descrição da vaga e receba uma versão moderna, bem formatada e otimizada para ATS.”

CTA principal:
“Gerar currículo grátis”

Seção Como funciona:
1. Envie seu currículo atual
2. Cole a descrição da vaga
3. Revise a versão gerada pela IA
4. Baixe em PDF e use na candidatura

Critérios de aceite:
- Landing page publicada e acessível.
- CTA principal funcionando.
- FAQ visível.
- Código morto removido.
- Nenhum componente antigo desativado permanece sem uso claro.
- Página funciona bem em desktop e mobile.
```

---

### Prompt 13 — Criar FAQ público e ajuda contextual no app

```text
Você é um agente de código frontend atuando em um SaaS de criação de currículos com IA.

Objetivo:
Adicionar FAQ público na landing page e ajuda contextual dentro do app.

Tarefas:
1. Criar seção de FAQ na landing page.
2. Criar botão com ícone “?” dentro do app.
3. Ao clicar no botão “?”, abrir modal de ajuda contextual.
4. A ajuda deve explicar:
   - Como criar currículo
   - Como usar a descrição da vaga
   - Como revisar o resultado
   - Como baixar PDF
   - Como funcionam os créditos
5. O modal deve ser simples, responsivo e não bloquear o fluxo principal de forma intrusiva.

FAQ público sugerido:
- O que é ATS?
- A IA inventa informações?
- Posso editar o currículo gerado?
- Posso baixar em PDF?
- Como funcionam os créditos?
- O currículo fica salvo?
- Preciso ter uma vaga específica?
- Posso gerar mais de uma versão?

Critérios de aceite:
- FAQ público aparece na landing page.
- Botão “?” aparece no app em local discreto.
- Modal de ajuda abre e fecha corretamente.
- Conteúdo ajuda o usuário a concluir geração e download.
```

---

### Prompt 14 — Criar modal de compra de créditos e mover histórico para Conta

```text
Você é um agente de código atuando em um SaaS de criação de currículos com IA que usa créditos para geração.

Objetivo:
Simplificar a experiência de compra de créditos e mover o histórico de pagamentos para a área de Conta/Configurações.

Contexto:
Atualmente existe uma área de planos/histórico de pagamento separada. A nova proposta é reduzir a navegação principal e concentrar dados financeiros na área de Conta.

Tarefas:
1. Mapear a implementação atual de planos, compra de créditos e histórico de pagamentos.
2. Mover o histórico de pagamentos para Conta/Configurações.
3. Criar modal de compra de créditos acessível por:
   - Indicador de créditos no topo;
   - Área de Conta/Configurações;
   - Fluxo de tentativa de geração sem créditos, se aplicável.
4. Exibir créditos disponíveis de forma clara.
5. Garantir que a compra continue integrada ao provedor de pagamento atual.
6. Garantir que eventos de analytics sejam disparados:
   - abriu_modal_compra_creditos
   - selecionou_pacote_creditos
   - iniciou_checkout
   - compra_concluida
   - compra_falhou

Critérios de aceite:
- Usuário vê créditos disponíveis.
- Usuário acessa histórico de pagamentos em Conta/Configurações.
- Usuário consegue comprar créditos via modal.
- Fluxo de compra não exige navegar para uma página separada de planos.
- Eventos de analytics são registrados.
```


### Prompt 15 — Corrigir parsing de PDF incompatível e mensagens de erro

```text
Você é um agente de código atuando na API de um SaaS de criação de currículos com IA.

Objetivo:
Reduzir falhas de geração causadas por PDFs incompatíveis/corrompidos e melhorar a mensagem para o usuário quando a extração de texto falhar.

Contexto observado nos logs:
Um usuário teve 4 tentativas de geração falhando por erro de extração de texto com mensagem semelhante a `bad XRef entry`. O sistema estornou créditos corretamente, mas a experiência do usuário foi frustrante.

Tarefas:
1. Localizar o fluxo de upload/leitura/extração de currículo em PDF.
2. Identificar a biblioteca atual de parsing de PDF e onde o erro `bad XRef entry` é capturado.
3. Garantir que qualquer falha de parsing:
   - Não consuma crédito definitivamente.
   - Registre evento estruturado `arquivo_curriculo_parse_falhou` com tipo de erro.
   - Retorne uma mensagem clara e acionável para o frontend.
4. Implementar mensagem para o usuário:
   "Não consegui ler corretamente este PDF. Tente salvar/exportar o arquivo novamente em PDF, enviar outro formato compatível ou colar o texto do currículo manualmente. Seu crédito não foi consumido."
5. Avaliar fallback seguro:
   - Tentar uma segunda estratégia de extração, se já houver biblioteca viável no projeto.
   - Caso contrário, apenas melhorar tratamento e mensagem, sem criar complexidade excessiva.
6. Criar testes para PDF válido, PDF inválido/corrompido e fallback de erro.

Critérios de aceite:
- Falha de PDF não quebra o fluxo global.
- Crédito é estornado ou não consumido em falhas de parsing.
- Usuário recebe orientação clara.
- Logs permitem identificar tipo e frequência do erro.
- Testes cobrem sucesso e falha de extração.
```

### Prompt 16 — Aumentar ou normalizar limite da descrição da vaga

```text
Você é um agente de código atuando no frontend e na API de um SaaS de currículos com IA.

Objetivo:
Reduzir erros 400 causados por descrições de vaga acima do limite atual de 4.000 caracteres.

Contexto observado nos logs:
Vários usuários colaram descrições de vaga longas, gerando erros de validação em `jobDescription`. Isso indica que o limite atual pode estar baixo ou que falta tratamento antes do envio.

Tarefas:
1. Localizar validação atual de `jobDescription` no frontend e na API.
2. Avaliar aumento do limite para 8.000 ou 10.000 caracteres.
3. Implementar contador de caracteres no frontend.
4. Antes do envio, normalizar o texto removendo excesso de espaços, quebras repetidas e metadados óbvios quando seguro.
5. Se o texto ainda exceder o limite, orientar o usuário com mensagem clara:
   "A descrição da vaga está muito longa. Remova trechos repetidos, benefícios, informações institucionais ou cole apenas responsabilidades, requisitos e diferenciais."
6. Registrar eventos:
   - `job_description_colada`
   - `job_description_excedeu_limite`
   - `job_description_normalizada`
7. Garantir que a API valide o limite final e retorne erro padronizado.

Critérios de aceite:
- Usuário entende o limite antes de gerar.
- Erros 400 por tamanho caem significativamente.
- Frontend e API usam limites compatíveis.
- Texto normalizado não remove conteúdo essencial da vaga.
```

### Prompt 17 — Tornar download mais visível no preview

```text
Você é um agente de código frontend atuando no fluxo de revisão/preview de um SaaS de currículos com IA.

Objetivo:
Aumentar a conversão de preview para download de PDF.

Contexto observado nos logs:
Há muitas chamadas `POST /preview-html`, indicando revisão frequente do currículo, mas poucos eventos de download confirmados. Usuários também relataram não encontrar onde baixar.

Tarefas:
1. Localizar a tela ou aba de preview/revisão do currículo.
2. Adicionar CTA principal claro: "Baixar currículo em PDF".
3. Manter o CTA visível no topo da tela ou como barra fixa/flutuante durante a revisão, sem atrapalhar a leitura.
4. Adicionar instruções pós-geração:
   - Compare com seu currículo antigo.
   - Revise se as informações estão corretas.
   - Edite se quiser personalizar.
   - Use este currículo para se candidatar à vaga informada.
5. Instrumentar eventos:
   - `botao_download_visualizado`
   - `clicou_baixar_pdf`
   - `download_url_gerada`
   - `download_concluido`
   - `download_falhou`
6. Garantir responsividade mobile.

Critérios de aceite:
- O botão de download é visível sem o usuário precisar procurar.
- O usuário consegue baixar PDF a partir do preview.
- Eventos permitem medir onde ocorre a queda: visualização, clique, URL ou download final.
```

### Prompt 18 — Corrigir polling e parar chamadas após `401`

```text
Você é um agente de código full-stack atuando em um SaaS de criação de currículos com IA.

Objetivo:
Corrigir o comportamento de polling para reduzir chamadas desnecessárias à API e interromper polling quando a sessão do usuário não for válida.

Contexto observado nos logs:
- O endpoint `/users/me/credits` foi chamado em intervalos fixos de aproximadamente 5 segundos.
- Houve rajadas de `401 Unauthorized` em `/auth/me` e `/users/me/credits`.
- O comportamento sugere que o frontend pode continuar consultando endpoints protegidos mesmo sem token/sessão válida.

Tarefas:
1. Localizar todos os pontos do frontend que fazem polling ou retry para:
   - `/auth/me`
   - `/users/me/credits`
   - endpoints protegidos relacionados à sessão, créditos ou billing.
2. Identificar timers, intervals, hooks, query libraries ou services responsáveis pelas chamadas recorrentes.
3. Implementar regra global: ao receber `401 Unauthorized`, interromper imediatamente qualquer polling protegido.
4. Garantir que o polling só seja retomado após login bem-sucedido.
5. Substituir polling fixo por backoff progressivo:
   - imediato
   - 5s
   - 10s
   - 20s
   - 30s
   - 60s
6. Evitar múltiplos timers simultâneos para o mesmo recurso.
7. Garantir cleanup de timers ao desmontar componentes ou trocar de rota.
8. Diferenciar estado “não autenticado/sessão expirada” de erro inesperado.
9. Criar ou ajustar testes, se houver estrutura de testes.
10. Não enfraquecer a segurança das rotas protegidas.

Critérios de aceite:
- Não existe polling infinito a cada 5 segundos com usuário parado na tela.
- Ao receber `401`, o polling é interrompido.
- Após logout ou sessão expirada, nenhuma chamada recorrente protegida continua ativa.
- Após login válido, o polling pode ser reativado.
- Não há timers duplicados após navegação entre páginas.
- Os logs ficam mais limpos e úteis para análise de produto e incidentes.
```

### Prompt 19 — Melhorar atualização de créditos após checkout

```text
Você é um agente de código frontend atuando em um SaaS que vende créditos para geração de currículos com IA.

Objetivo:
Melhorar a experiência do usuário após iniciar ou retornar de um checkout, exibindo estado de processamento e atualizando créditos com polling controlado.

Contexto:
O usuário compra créditos via Mercado Pago. Os logs indicam que a atualização de créditos pode não acontecer imediatamente, especialmente quando o webhook demora ou falha temporariamente. O frontend atualmente consulta créditos com polling frequente.

Tarefas:
1. Identificar o fluxo de compra de créditos e retorno do checkout.
2. Detectar quando o usuário iniciou uma compra ou retornou de checkout.
3. Criar estado visual de “processando pagamento”.
4. Exibir a mensagem:
   “Estamos processando seu pagamento. Se ele já foi aprovado, seus créditos aparecerão em instantes.”
5. Iniciar polling temporário de créditos com backoff apenas durante esse estado.
6. Criar botão manual “Atualizar créditos”.
7. Parar polling após sucesso, timeout, navegação relevante ou erro `401`.
8. Evitar polling indefinido.
9. Registrar eventos de analytics, se a base já tiver mecanismo para isso:
   - `checkout_retorno_detectado`
   - `pagamento_processando_exibido`
   - `polling_creditos_iniciado`
   - `polling_creditos_backoff_aplicado`
   - `polling_creditos_atualizado`
   - `polling_creditos_timeout`

Critérios de aceite:
- Usuário vê feedback claro após checkout.
- Créditos são atualizados automaticamente quando disponíveis.
- Existe opção manual para atualizar créditos.
- Polling não continua indefinidamente.
- O estado de processamento desaparece após sucesso, timeout ou erro de sessão.
```

### Prompt 20 — Tornar webhook do Mercado Pago resiliente a delay

```text
Você é um agente de código backend atuando em uma API NestJS de um SaaS que vende créditos via Mercado Pago.

Objetivo:
Tornar o webhook de pagamento resiliente quando a API do Mercado Pago retorna temporariamente “Payment not found”.

Contexto observado nos logs:
Foi registrado `BILLING_WEBHOOK_PAYMENT_FETCH_FAILED` com erro “Payment not found”. Isso pode ocorrer quando a notificação do Mercado Pago chega antes de o pagamento estar disponível para consulta na API deles.

Tarefas:
1. Localizar o handler de webhook do Mercado Pago.
2. Identificar o ponto onde a API busca detalhes do pagamento.
3. Quando o erro for `Payment not found`, não tratar como falha definitiva imediatamente.
4. Implementar retry com atrasos progressivos:
   - 10 segundos
   - 30 segundos
   - 60 segundos
5. Garantir idempotência: o mesmo pagamento não pode creditar o usuário mais de uma vez.
6. Registrar logs estruturados para:
   - `webhook_pagamento_recebido`
   - `webhook_pagamento_fetch_falhou`
   - `webhook_pagamento_retry_agendado`
   - `webhook_pagamento_processado`
   - `webhook_pagamento_falhou`
   - `credito_aplicado`
7. Se houver fila/job scheduler no projeto, usar a solução existente. Se não houver, propor a alternativa mais simples e segura para o estágio atual.
8. Garantir que outros erros não sejam mascarados indevidamente.
9. Criar testes para webhook normal, pagamento atrasado, pagamento inexistente e duplicidade.

Critérios de aceite:
- `Payment not found` gera retry controlado.
- Pagamento aprovado credita o usuário mesmo se a primeira consulta falhar.
- Créditos não são duplicados.
- Logs mostram claramente tentativas e resultado final.
- Falha final fica registrada para análise manual.
```

---
---

---
---

## 14. Critérios de decisão após próxima rodada

Após a próxima validação com pessoas buscando vaga real, tomar decisões com base nos dados.

### Cenário A — Usuários geram, baixam e dizem que usariam

Interpretação:

- Existe sinal forte de valor.
- Continuar melhorando IA, fluxo de download e aquisição.
- Começar teste mais direto de pagamento.

### Cenário B — Usuários geram, gostam, mas não baixam

Interpretação:

- Problema pode estar no CTA, confiança ou contexto.
- Revisar fluxo pós-geração.
- Adicionar explicação de melhorias.
- Investigar entrevistas.

### Cenário C — Usuários geram, mas não confiam para usar

Interpretação:

- Problema de qualidade percebida.
- Melhorar prompt.
- Adicionar análise currículo vs vaga.
- Mostrar antes/depois.
- Deixar edição mais clara.

### Cenário D — Usuários nem geram

Interpretação:

- Problema de proposta, onboarding, aquisição ou fricção inicial.
- Revisar landing page.
- Revisar copy.
- Simplificar primeiro uso.

### Cenário E — Usuários usam, mas não pagam

Interpretação:

- Validou uso, mas não monetização.
- Testar preço, pacote, créditos e promessa de valor.
- Oferecer créditos adicionais pagos após download bem-sucedido.

---

## 15. Resumo executivo

A validação inicial foi positiva para usabilidade e percepção geral, e os logs da API reforçaram que o fluxo principal é usado: houve gerações concluídas, uso frequente do preview, downloads confirmados e algumas intenções de checkout. Ainda assim, a amostra é pequena e insuficiente para afirmar demanda real de mercado.

O MVP não parece estar quebrado. A geração funcionou, a ideia foi entendida e o output foi considerado útil/editável. O principal gargalo observado foi o pós-geração: muitos usuários olharam o currículo, mas não baixaram ou não entenderam claramente como baixar.

A prioridade agora é melhorar o fluxo de download, explicar o valor do currículo gerado, instrumentar métricas e testar novamente com pessoas que estejam realmente procurando vaga e tenham uma candidatura real em mente.

A próxima validação deve responder:

```text
Pessoas com dor real geram, baixam, usam e pagam por currículos adaptados para vagas específicas?
```

Enquanto essa pergunta não for respondida, evitar construir muitas funcionalidades novas. As novas tarefas estruturais — reorganizar a página de Currículos, criar landing page/FAQ e organizar front/API/infra — fazem sentido desde que sejam tratadas como suporte à validação, não como expansão prematura do produto. O foco continua sendo aprendizado validado.

---

## Atualizacao executiva de status (2026-05-07)

### Feito
- Reforco do funil principal: geracao -> review -> download.
- Confirmacao de consumo de credito e validacoes de entrada.
- Ajustes de polling/sessao e experiencia de retorno de checkout.
- Instrumentacao final com checklist E2E unico de release.

### Pendente residual
- Refinos de aquisicao (landing/copy/FAQ) e ajuda contextual adicional.
- Dashboard consolidado para leitura semanal automatica de metricas.

### Descartado (por decisao)
- Bloco de deploy Docker/GHCR/VPS nao sera baseline obrigatoria desta trilha.
- Operacao desta fase permanece com CI e deploy web no fluxo atual.
