# Applin — Plano Consolidado de Validação e Crescimento

Versão 1.0 — Julho 2026

---

## Premissas

- Produto funcional (currículo + vaga → versão otimizada → paywall para download).
- Ticket: R$ 19.
- Estágio: pré-validação — volume próximo de zero, sem vendas orgânicas.
- Não adicionar complexidade de produto antes de ter dados reais de demanda.
- Distribuição e refinamento de posicionamento rodam em paralelo desde o dia 1.

---

## Fase 1 — Volume + Validação (Semanas 1–6)

Objetivo: gerar tráfego, medir funil, coletar feedback — tudo ao mesmo tempo.

### 1.1 Reposicionamento de copy (zero código)

Trocar a mensagem de "gere um currículo com IA" para o mecanismo de dor do ATS:

| Onde | De | Para |
|------|----|------|
| Headline Hero | "Adapte seu currículo para cada vaga" | "Seu currículo está sendo eliminado antes de qualquer entrevista" |
| Subtítulo | Funcionalidade (IA, PDF) | Resultado ("descubra o que falta para passar na triagem automática") |
| CTA principal | "Gerar currículo" | "Analisar meu currículo gratuitamente" |
| Como funciona | 3 passos genéricos | 5 passos com linguagem ATS (analisa → identifica gaps → reescreve → score → download) |

Adicionar na landing (sem dev de backend):

- Bloco "Antes x Depois" com exemplo visual de score subindo.
- Bloco de autoridade: "compatível com Gupy, Workday, Greenhouse".
- Garantias: reembolso 7 dias, dados protegidos (LGPD), sem assinatura.
- Contador social: "X currículos analisados" (mesmo que comece baixo — mostra atividade).

Esforço: ~2–3 dias de frontend/copy.
Impacto: alto — muda percepção de valor sem tocar no produto.

---

### 1.2 Redução de fricção: modo "Veja um exemplo"

Problema: quem chega curioso (via TikTok/Instagram) não tem currículo + vaga em mãos naquele momento. Exigir os dois de cara mata a conversão de topo de funil.

Solução: adicionar um botão "Ver exemplo de otimização" na landing/canvas que carrega um currículo fictício + vaga fictícia pré-preenchidos e roda o fluxo completo (score, keywords, antes/depois). O usuário vê o valor sem precisar ter nada em mãos.

Regras:

- Não remove a exigência de currículo + vaga para gerar de verdade (isso filtra lead qualificado).
- Deixa claro ao final do exemplo: "Agora cole seu currículo e qualquer vaga parecida — não precisa ser a exata".
- O exemplo deve ser de um nicho comum (ex: analista administrativo) para maximizar identificação.

Esforço: ~1–2 dias (dados estáticos + rota de preview, sem chamar IA real).
Impacto: alto — destrava todo o tráfego de curiosidade vindo de redes sociais.

---

### 1.3 Distribuição (paralela desde o dia 1)

Canais prioritários por esforço x retorno:

| Canal | Ação | Frequência | Métrica |
|-------|------|------------|---------|
| TikTok/Reels | Vídeos curtos com ganchos de dor ("reprovado em tudo mesmo com 5 anos de experiência") | 3–5/semana | Views → cliques no link da bio |
| TabNews | Post "Pitch" técnico mostrando como funciona por trás (score, NLP, antes/depois) | 1x | Upvotes, comentários, tráfego direto |
| Grupos Facebook (SP geral, TI, Afrotrampos) | Entrar, observar regras, contribuir com valor antes de postar sobre o produto | Contínuo | Cliques, gerações |
| SEO | 1 artigo por semana — nicho de profissão + ATS ("currículo para vendas passar na Gupy") | 1/semana | Tráfego orgânico em 60–90 dias |

Ganchos de conteúdo validados (fonte: Reclame Aqui da Gupy):

- "Fui reprovado em todas as vagas mesmo com X anos de experiência"
- "O recrutador disse que eu era o melhor, mas o sistema já tinha me cortado"
- "Ninguém te explica os critérios — até agora"

---

### 1.4 Instrumentação de funil

Medir desde o primeiro dia:

1. Visitantes únicos (landing)
2. Cliques no CTA / "Ver exemplo"
3. Gerações iniciadas (currículo + vaga enviados)
4. Gerações concluídas (preview entregue)
5. Cliques em "Comprar"
6. Compras concluídas

KPIs:

- Conversão Visitante → Geração
- Conversão Geração → Compra
- Conversão Total (ponta a ponta)

Ferramentas: analytics + eventos customizados (já existentes ou triviais de adicionar).

---

## Fase 2 — Otimização de Conversão (após ~30–50 gerações)

Objetivo: aumentar receita sem criar features novas.

### 2.1 Testes de preço

A/B test simples:

- Grupo A: R$ 19
- Grupo B: R$ 24
- Grupo C: R$ 29

Avaliar: conversão, receita total, receita por visitante.

### 2.2 Reforço de confiança (iterativo)

- Adicionar depoimentos reais assim que surgirem (mesmo 1–2 já ajudam).
- Mostrar números reais: "X currículos otimizados esta semana".
- Incluir exemplo visual de "Antes x Depois" com dados reais (anonimizados).

### 2.3 Refinamento de copy baseado em dados

- Qual gancho de conteúdo trouxe mais tráfego qualificado?
- Qual CTA converteu melhor?
- Ajustar landing com base nos dados reais — não em suposição.

---

## Fase 3 — Descoberta de Produto (após ~100 vendas)

Objetivo: identificar o próximo produto sem construí-lo antes.

### Fake Door Test

Adicionar opção "Premium" (R$ 39) na página de checkout ou pós-compra:

Inclui:
- Carta de apresentação otimizada
- Relatório ATS avançado
- Sugestões para LinkedIn

Ao clicar: "Em breve — entre na lista de espera."

Métrica: % de cliques. Se interesse > 15–20%, construir. Se não, testar outro bundle.

---

## Fase 4 — Consolidação (após ~500–1000 clientes)

Sinais de product-market fit:

- Usuários indicando amigos espontaneamente.
- Conversão crescente sem aumentar gasto.
- Compras recorrentes (mesma pessoa, outra vaga).
- Feedback positivo consistente.

Só após esses sinais:

- Revisar posicionamento.
- Avaliar sistema de créditos / planos.
- Construir a feature mais pedida na pesquisa pós-compra.
- Considerar expansões do evolution-1 (dashboard, módulos, etc.).

---

## O que NÃO fazer agora

- Criar sistema de créditos ou assinatura.
- Construir módulo de LinkedIn, carta, entrevista.
- Redesenhar a interface inteira.
- Investir em blog extenso antes de ter tráfego de redes validando os ângulos.
- Gastar tempo em funcionalidades que ninguém pediu com dados reais.

---

## Resumo de prioridades (próximas 2 semanas)

| # | Ação | Esforço | Impacto |
|---|------|---------|---------|
| 1 | Reescrever copy da landing (headline, subtítulo, CTA, blocos de autoridade) | 2–3 dias | ★★★★★ |
| 2 | Implementar modo "Ver exemplo" | 1–2 dias | ★★★★★ |
| 3 | Começar produção de conteúdo curto (TikTok/Reels) | Contínuo | ★★★★★ |
| 4 | Post no TabNews | 1h | ★★★★☆ |
| 5 | Entrar nos grupos de Facebook e observar | 1h | ★★★☆☆ |
| 6 | Instrumentar funil (se não estiver) | 1 dia | ★★★★★ |
| 7 | Configurar e-mail pós-compra com pesquisa | 0.5 dia | ★★★★☆ |
