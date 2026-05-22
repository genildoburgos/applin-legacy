# RELATORIO ESTRATEGICO DE VENDAS - APPLIN

## Plataforma de Engenharia de Curriculo com IA

**Data:** Maio 2026
**Status:** MVP funcional, pre-lancamento comercial
**Autor:** Consultoria de Marketing e Vendas
**Versao:** 1.0

---

## SUMARIO EXECUTIVO

O Applin e uma plataforma SaaS de geracao e adaptacao de curriculos otimizados para ATS (Applicant Tracking Systems) utilizando inteligencia artificial (Google Gemini). O produto transforma curriculos genericos em documentos estrategicos, adaptados especificamente para cada vaga, com analise de compatibilidade, score ATS e recomendacoes personalizadas.

**Situacao atual:**
- MVP funcional e completo
- Zero clientes pagantes
- Sem pitch de vendas estruturado
- Sem slides ou material de apresentacao
- Sem cadastro em plataformas de distribuicao
- Sem metas comerciais definidas
- Landing page com copywriting implementado
- Sistema de pagamento integrado (Mercado Pago)
- 4 pacotes de creditos + teste gratis

---

## 1. ANALISE DO PRODUTO

### 1.1 O Que o Applin Faz (Proposta de Valor Central)

O Applin resolve dois problemas criticos do mercado de trabalho moderno:

| Problema | Impacto | Como o Applin Resolve |
|----------|---------|----------------------|
| Filtros ATS descartam 75% dos curriculos | Candidatos qualificados nunca chegam ao recrutador | Otimizacao por palavras-chave da vaga especifica |
| Recrutadores decidem em 6 segundos | Curriculos genericos sao ignorados | Estrutura profissional + destaque de resultados relevantes |
| Cada vaga exige um curriculo diferente | Candidatos enviam o mesmo CV para tudo | Geracao automatica de versao adaptada por vaga |

### 1.2 Funcionalidades Entregues no MVP

**Core do Produto:**
- Upload de curriculo (PDF, DOCX ou texto livre)
- Input da descricao da vaga
- Geracao de curriculo adaptado com IA (Gemini 2.5 Flash)
- Preview HTML em tempo real (fiel ao PDF final)
- Edicao inline antes da exportacao
- Exportacao em PDF profissional
- Suporte a PT, EN e ES

**Analise e Inteligencia:**
- ATS Score (compatibilidade com a vaga)
- Identificacao de pontos fortes
- Recomendacoes personalizadas
- Relatorio de palavras-chave

**Templates Profissionais:**
- Minimalist 
- Harvard 
- Professional 
- LinkedIn 
- Modern

**Infraestrutura Comercial:**
- Sistema de creditos com expiracao (30 dias)
- Checkout integrado via Mercado Pago
- Garantia de 7 dias
- Suporte via WhatsApp
- Historico de transacoes
- Google OAuth + email/senha

### 1.3 Diferenciais Competitivos

| Diferencial | Descricao |
|-------------|-----------|
| Adaptacao por vaga | Nao e um gerador generico; cada curriculo e unico para cada oportunidade |
| ATS Score transparente | O usuario ve exatamente sua compatibilidade antes de enviar |
| Relatorio de analise | Pontos fortes + recomendacoes + palavras-chave identificadas |
| Edicao antes de exportar | Controle total sobre o resultado final |
| Multi-idioma | PT, EN, ES nativos |
| Preco acessivel | A partir de R$9,90 por curriculo |

---

## 2. ANALISE DE MERCADO E POSICIONAMENTO

### 2.1 Tamanho do Mercado (Brasil)

| Metrica | Valor |
|---------|-------|
| Desempregados no Brasil (2026) | ~8-9 milhoes |
| Pessoas buscando recolocacao ativamente | ~15-20 milhoes |
| Universitarios entrando no mercado/ano | ~1.2 milhoes |
| Profissionais insatisfeitos buscando mudanca | ~30% da forca de trabalho |
| Mercado global de resume builders | US$1.5B+ (crescendo 10%/ano) |

### 2.2 Publico-Alvo Primario

**Persona 1: O Estagiario/Junior (18-25 anos)**
- Primeiro emprego ou estagio
- Nao sabe o que destacar
- Sensivel a preco
- Muito presente em TikTok/Instagram
- Dor: "Nao sei como fazer um curriculo bom"

**Persona 2: O Profissional em Transicao (25-40 anos)**
- Mudando de area ou empresa
- Curriculo desatualizado
- Aplica para multiplas vagas por semana
- Presente no LinkedIn
- Dor: "Meu curriculo nao passa nos filtros"

**Persona 3: O Candidato Intensivo (qualquer idade)**
- Desempregado ou insatisfeito
- Aplica para 5-20 vagas por semana
- Precisa de volume com qualidade
- Dor: "Nao tenho tempo de adaptar para cada vaga"

### 2.3 Concorrentes Diretos e Indiretos

| Concorrente | Tipo | Preco | Fraqueza vs Applin |
|-------------|------|-------|-------------------|
| Canva (curriculos) | Template estatico | Gratis/Pro | Nao adapta por vaga, sem ATS score |
| Zety/Resume.io | Builder generico | $2-25/mes | Nao usa IA para adaptar, templates fixos |
| Kickresume | Builder + IA | $5-25/mes | IA generica, nao analisa vaga especifica |
| ChatGPT direto | IA generica | $20/mes | Sem template, sem PDF, sem score, sem UX |
| Jobscan | Apenas ATS check | $50/mes | Nao gera curriculo, apenas analisa |
| Consultores de carreira | Servico manual | R$200-2000 | Caro, lento, nao escala |

**Posicionamento unico do Applin:** E o unico que combina geracao adaptada por vaga + ATS score + relatorio + templates profissionais + preco acessivel em um unico fluxo.


---

## 3. ESTRUTURA DE PRECOS E MONETIZACAO

### 3.1 Modelo Atual de Precificacao

| Pacote | Creditos | Preco | Preco/Curriculo | Desconto | Posicionamento |
|--------|----------|-------|-----------------|----------|----------------|
| Teste Gratis | 1 | R$0,00 | R$0,00 | - | Ativacao e prova de valor |
| Aplicacao Unica | 1 | R$9,90 | R$9,90 | - | Entrada / experimentacao |
| Mais Escolhido | 3 | R$19,90 | R$6,63 | -33% | Conversao principal |
| Melhor Custo-Beneficio | 10 | R$29,90* | R$2,99* | -70%* | Volume / busca ativa |
| Busca Intensiva | 20 | R$49,90* | R$2,50* | -75%* | Power users |

*Valores estimados baseados na logica de desconto progressivo do sistema. Os valores exatos sao configurados via BILLING_PACKAGES_JSON no backend.

### 3.2 Logica de Monetizacao

```
[Cadastro Gratis] -> [1 Credito Gratis] -> [Experiencia WOW] -> [Compra de Creditos]
                                                                        |
                                                              [Creditos expiram em 30 dias]
                                                                        |
                                                              [Recompra recorrente]
```

**Gatilhos de conversao implementados:**
- 1 credito gratis no cadastro (prova de valor sem risco)
- Expiracao de 30 dias (urgencia natural)
- Desconto progressivo por volume (incentivo a pacotes maiores)
- Garantia de 7 dias (reducao de risco percebido)
- Checkout integrado na propria pagina (sem redirecionamento)

### 3.3 Unit Economics Estimada

| Metrica | Valor Estimado |
|---------|---------------|
| CAC (Custo de Aquisicao) | R$0 (organico inicial) |
| Ticket Medio Esperado | R$19,90 (pacote de 3) |
| Custo por geracao (Gemini + infra) | ~R$0,30-0,80 |
| Margem bruta por credito | ~85-95% |
| LTV estimado (3 compras) | R$59,70 |
| Churn natural | Alto (produto transacional) |

### 3.4 Recomendacoes de Precificacao

**Ajustes sugeridos para lancamento:**

1. **Manter o gratis como ancora** - O primeiro curriculo gratis e o melhor vendedor
2. **Pacote de 3 como hero** - Posicionar visualmente como "mais escolhido" (ja implementado)
3. **Criar urgencia real** - Considerar desconto de lancamento temporario (ex: -30% nos primeiros 30 dias)
4. **Testar preco do pacote unitario** - R$9,90 pode ser alto para primeiro pagamento; testar R$7,90
5. **Adicionar pacote anual/mensal futuro** - Assinatura com creditos mensais para usuarios recorrentes

---

## 4. ESTRATEGIA DE GO-TO-MARKET

### 4.1 Fase 1: Validacao (Semanas 1-4)

**Objetivo:** Conseguir os primeiros 50 usuarios ativos e 10 pagantes.

| Acao | Canal | Meta | Esforco |
|------|-------|------|---------|
| Posts LinkedIn pessoal | LinkedIn | 500 impressoes/post | 2h/semana |
| Video curto mostrando geracao | TikTok/Reels | 1 video/semana | 3h/semana |
| Participacao em grupos | WhatsApp/Facebook | 5 grupos ativos | 1h/dia |
| Posts em r/brdev e r/desempregados | Reddit | 2 posts/semana | 1h/semana |
| Outreach direto para amigos/rede | WhatsApp | 30 pessoas | 1 vez |

**Conteudo prioritario para LinkedIn:**
- "Antes vs Depois" de um curriculo (screenshot do ATS score)
- "Por que seu curriculo nao passa no filtro do RH"
- "Testei adaptar meu curriculo com IA para uma vaga especifica"
- Carrossel: "5 erros que fazem seu curriculo ser descartado pelo ATS"

**Conteudo prioritario para TikTok/Reels:**
- Screencast de 30s: "Cole a vaga, envie o curriculo, veja a magica"
- "POV: voce descobre que seu curriculo tem 30% de compatibilidade"
- "Como eu adaptei meu curriculo em 3 minutos"

### 4.2 Fase 2: Tracao (Semanas 5-12)

**Objetivo:** 200 usuarios, 50 pagantes, R$1.000/mes em receita.

| Acao | Canal | Meta |
|------|-------|------|
| Programa de indicacao | In-app | 1 credito gratis por indicacao |
| Parcerias com influencers de carreira | Instagram/YouTube | 2-3 micro-influencers |
| SEO organico | Blog/Landing | 5 artigos otimizados |
| Cadastro em Product Hunt BR | Product Hunt | 1 lancamento |
| Cadastro em diretorio de ferramentas IA | Futurepedia, There's an AI | Listagem |

**Artigos SEO sugeridos:**
1. "Como fazer um curriculo ATS em 2026"
2. "O que e ATS e por que seu curriculo e descartado"
3. "Curriculo para estagio: guia completo"
4. "Como adaptar curriculo para cada vaga (sem perder horas)"
5. "Modelo de curriculo Harvard: por que funciona"

### 4.3 Fase 3: Escala (Mes 4+)

**Objetivo:** 1.000 usuarios, 200 pagantes, R$5.000/mes.

- Ads pagos (Google Ads: "curriculo com IA", "curriculo ATS")
- Retargeting de visitantes da landing page
- Parcerias com universidades e centros de carreira
- Programa de afiliados
- Expansao para mercado PT (Portugal) e ES (Espanha/Latam)

---

## 5. MATERIAIS DE VENDA NECESSARIOS

### 5.1 Inventario Atual vs Necessario

| Material | Status | Prioridade | Esforco |
|----------|--------|------------|---------|
| Landing page com copy | ✅ Pronto | - | - |
| Pagina de precos | ✅ Pronto | - | - |
| FAQ completo | ✅ Pronto | - | - |
| Depoimentos (11 na landing) | ✅ Pronto | - | - |
| Checkout integrado | ✅ Pronto | - | - |
| Pitch de vendas (texto) | ❌ Nao existe | CRITICA | 4h |
| Pitch deck (slides) | ❌ Nao existe | ALTA | 8h |
| Video demo do produto | ❌ Nao existe | CRITICA | 4h |
| One-pager (PDF 1 pagina) | ❌ Nao existe | ALTA | 3h |
| Descricao para marketplaces | ❌ Nao existe | MEDIA | 2h |
| Email sequences (nurturing) | ❌ Nao existe | MEDIA | 6h |
| Media kit | ❌ Nao existe | BAIXA | 4h |
| Case studies | ❌ Nao existe | BAIXA (precisa de clientes) | - |

### 5.2 Pitch de Vendas (Proposta)

**Elevator Pitch (30 segundos):**

> "O Applin adapta seu curriculo para cada vaga em 3 minutos usando IA. Voce cola a descricao da vaga, envia seu curriculo, e recebe uma versao otimizada com as palavras-chave certas, um score de compatibilidade ATS e recomendacoes do que destacar na entrevista. O primeiro curriculo e gratis."

**Pitch Expandido (2 minutos):**

> "Voce sabia que 75% dos curriculos sao descartados por robos antes de chegar a um humano? Esses sistemas, chamados ATS, procuram palavras-chave especificas da vaga. Se seu curriculo nao fala a linguagem daquela oportunidade, ele simplesmente desaparece.
>
> O Applin resolve isso. Voce cola a descricao da vaga, envia seu curriculo atual, e em menos de 3 minutos recebe:
> - Um curriculo completamente adaptado para aquela vaga especifica
> - Um score ATS mostrando sua compatibilidade
> - Um relatorio com seus pontos fortes e o que melhorar
> - Um PDF profissional pronto para enviar
>
> Nao inventamos experiencias. Reorganizamos e reescrevemos o que voce ja fez, destacando o que e mais relevante para cada oportunidade.
>
> O primeiro curriculo e gratis. Depois, pacotes a partir de R$9,90. Cada vaga merece um curriculo feito para ela."

### 5.3 Descricao para Plataformas e Diretorios

**Descricao curta (160 caracteres):**
> Adapte seu curriculo para cada vaga com IA. Score ATS, analise de compatibilidade e PDF profissional em 3 minutos.

**Descricao media (500 caracteres):**
> O Applin usa inteligencia artificial para adaptar seu curriculo especificamente para cada vaga. Cole a descricao da oportunidade, envie seu CV e receba uma versao otimizada com palavras-chave da vaga, score de compatibilidade ATS, analise de pontos fortes e recomendacoes. Edite antes de exportar e baixe um PDF profissional pronto para envio. Primeiro curriculo gratis. Suporte a portugues, ingles e espanhol.

**Descricao longa (para Product Hunt, blogs, etc.):**
> Cada vaga procura coisas diferentes. Duas oportunidades com o mesmo cargo podem exigir ferramentas, habilidades e experiencias completamente distintas. O Applin entende isso.
>
> Nossa plataforma usa Google Gemini para analisar a descricao da vaga e reestruturar seu curriculo, priorizando experiencias relevantes, injetando palavras-chave de forma natural e gerando um documento profissional otimizado para sistemas ATS.
>
> O que voce recebe: curriculo adaptado em PDF, score ATS de compatibilidade, relatorio de pontos fortes, recomendacoes para entrevista. Tudo em menos de 3 minutos.
>
> Funcionalidades: upload PDF/DOCX/texto, preview em tempo real, edicao inline, 5 templates profissionais, suporte PT/EN/ES, checkout integrado, garantia de 7 dias.

---

## 6. PLATAFORMAS E CANAIS DE DISTRIBUICAO

### 6.1 Onde Cadastrar o Applin (Prioridade)

| Plataforma | Tipo | Prioridade | Custo | Potencial |
|------------|------|------------|-------|-----------|
| Product Hunt | Lancamento | ALTA | Gratis | Visibilidade tech global |
| LinkedIn (pagina empresa) | Rede social | CRITICA | Gratis | Publico-alvo direto |
| Google Meu Negocio | Local/SEO | MEDIA | Gratis | SEO local |
| Futurepedia | Diretorio IA | ALTA | Gratis | Trafego qualificado |
| There's an AI for That | Diretorio IA | ALTA | Gratis | Trafego qualificado |
| ToolPilot.ai | Diretorio IA | MEDIA | Gratis | Trafego |
| AI Tools Directory | Diretorio IA | MEDIA | Gratis | Trafego |
| AppSumo | Marketplace | BAIXA (futuro) | Revenue share | Volume de vendas |
| Hotmart/Kiwify | Afiliados | MEDIA | Revenue share | Rede de afiliados BR |
| Instagram (perfil) | Rede social | ALTA | Gratis | Audiencia jovem BR |
| TikTok (perfil) | Rede social | ALTA | Gratis | Viralidade |
| YouTube | Video | MEDIA | Gratis | SEO + autoridade |

### 6.2 Estrategia por Canal

**LinkedIn (prioridade maxima):**
- Criar Company Page
- Posts 3x/semana (antes/depois, dicas, bastidores)
- Engajar em posts sobre carreira e recrutamento
- Conectar com recrutadores e coaches de carreira

**TikTok/Reels (alto potencial viral):**
- Videos de 15-60s mostrando o produto em acao
- "POV" e trends adaptados para carreira
- Frequencia: 3-5 videos/semana
- Hashtags: #curriculo #emprego #ats #carreira #ia

**SEO/Blog:**
- Artigos long-tail sobre curriculo e ATS
- Landing pages por keyword (ex: /curriculo-ats, /curriculo-estagio)
- Schema markup para rich snippets


---

## 7. METAS COMERCIAIS SUGERIDAS

### 7.1 Metas por Fase

**Fase 1 - Validacao (Semanas 1-4):**

| Metrica | Meta | Como Medir |
|---------|------|------------|
| Usuarios cadastrados | 50 | Dashboard admin |
| Curriculos gerados (gratis) | 40 | Tabela resumes |
| Pagamentos realizados | 10 | Tabela transactions |
| Receita | R$150-200 | Mercado Pago |
| Taxa de conversao free->paid | 20% | Cadastros vs pagamentos |
| NPS informal | 7+ | WhatsApp/feedback |

**Fase 2 - Tracao (Semanas 5-12):**

| Metrica | Meta | Como Medir |
|---------|------|------------|
| Usuarios cadastrados | 200 | Dashboard |
| Curriculos gerados total | 300 | Tabela resumes |
| Pagamentos realizados | 50 | Transactions |
| Receita mensal | R$1.000 | Mercado Pago |
| Taxa de conversao | 25% | Metricas |
| Recompra (2+ compras) | 15% | Historico billing |
| Visitantes landing/mes | 2.000 | Analytics |

**Fase 3 - Escala (Mes 4-6):**

| Metrica | Meta | Como Medir |
|---------|------|------------|
| Usuarios cadastrados | 1.000 | Dashboard |
| Receita mensal | R$5.000 | Mercado Pago |
| Pagantes ativos/mes | 200 | Transactions |
| CAC (com ads) | < R$15 | Ads spend / conversoes |
| LTV | > R$45 | Receita media por usuario |
| Visitantes landing/mes | 10.000 | Analytics |

### 7.2 North Star Metric

**Metrica principal:** Numero de curriculos gerados por semana

Justificativa: Esta metrica captura tanto usuarios gratis (potenciais pagantes) quanto pagantes (receita). Se curriculos estao sendo gerados, o produto esta entregando valor.

### 7.3 Funil de Conversao Esperado

```
Visitante Landing Page ........... 100%
    |
    v
Cadastro .......................... 15-25%
    |
    v
Primeiro curriculo gerado ........ 70-80% dos cadastros
    |
    v
Compra de creditos ............... 20-30% dos que geraram
    |
    v
Recompra ......................... 15-20% dos pagantes
```

---

## 8. COPYWRITING E MESSAGING

### 8.1 Mensagens-Chave (Hierarquia)

**Mensagem primaria:**
> "Adapte seu curriculo para cada vaga em 3 minutos com IA."

**Mensagem secundaria:**
> "Veja seu Score ATS antes de enviar. Saiba exatamente o que o robo do RH procura."

**Mensagem terciaria:**
> "Primeiro curriculo gratis. Sem cartao. Pronto para enviar."

### 8.2 Headlines Testadas/Sugeridas para A/B

| Variante | Headline | Foco |
|----------|----------|------|
| A (atual) | "Adapte seu curriculo para cada vaga." | Beneficio direto |
| B | "Ver meu Score ATS gratis" | Curiosidade + gratis |
| C | "75% dos curriculos sao descartados por robos. O seu passa?" | Medo/urgencia |
| D | "Pare de enviar o mesmo curriculo para todas as vagas." | Dor |
| E | "Curriculo adaptado + Score ATS + Relatorio. Em 3 minutos." | Features |

### 8.3 Objecoes Comuns e Respostas

| Objecao | Resposta |
|---------|----------|
| "Posso fazer isso no ChatGPT" | "O ChatGPT nao gera PDF profissional, nao calcula ATS score, nao tem templates e voce precisa fazer prompt engineering. Aqui e 1 clique." |
| "E caro" | "R$6,63 por curriculo adaptado. Um consultor cobra R$200+. E o primeiro e gratis." |
| "A IA inventa coisas?" | "Nao. Reorganizamos e reescrevemos o que voce ja fez. Voce revisa e edita antes de baixar." |
| "Nao sei se funciona" | "Gere seu primeiro curriculo gratis e veja o Score ATS. Sem cartao, sem compromisso." |
| "Ja tenho um curriculo bom" | "Bom para qual vaga? Cada oportunidade procura coisas diferentes. Veja seu score de compatibilidade." |
| "Nao confio em IA" | "Voce tem controle total. Edite qualquer parte antes de exportar. A IA sugere, voce decide." |

### 8.4 Gatilhos Psicologicos Utilizados

| Gatilho | Implementacao no Applin |
|---------|------------------------|
| Reciprocidade | 1 curriculo gratis sem pedir cartao |
| Escassez | Creditos expiram em 30 dias |
| Prova social | 11 depoimentos + empresas mencionadas (Google, Nubank, etc.) |
| Autoridade | Template Harvard + IA Google Gemini |
| Simplicidade | "3 minutos" + "1 clique" |
| Medo de perda | "75% dos curriculos sao descartados" |
| Garantia | 7 dias de reembolso |
| Ancoragem | Preco de consultor (R$200+) vs Applin (R$9,90) |

---

## 9. ANALISE SWOT COMERCIAL

### Forcas (Strengths)
- Produto funcional e completo (MVP robusto)
- Proposta de valor clara e diferenciada
- Preco acessivel para o mercado BR
- Tecnologia de ponta (Gemini 2.5)
- Checkout integrado e funcional
- Landing page com copy profissional
- Multi-idioma (PT/EN/ES)
- Margem bruta altissima (~90%)

### Fraquezas (Weaknesses)
- Zero clientes e zero prova social real
- Sem historico de metricas de conversao
- Operacao solo (dependencia do fundador)
- Sem budget de marketing
- Sem pitch deck ou materiais de venda
- Sem presenca em nenhuma plataforma/diretorio
- Depoimentos na landing sao ficticios (risco de credibilidade)

### Oportunidades (Opportunities)
- Mercado de desemprego alto no Brasil
- Crescimento de ferramentas IA (hype favoravel)
- Poucos concorrentes diretos no Brasil com essa proposta
- Potencial viral (antes/depois de curriculo)
- Expansao para PT/ES com baixo esforco
- Parcerias com universidades e bootcamps
- Modelo B2B futuro (empresas de RH, outplacement)

### Ameacas (Threats)
- ChatGPT e Gemini direto (usuarios avancados fazem sozinhos)
- Concorrentes internacionais entrando no BR
- Dependencia do Google Gemini (custo pode subir)
- Produto transacional (baixa retencao natural)
- Risco regulatorio (LGPD com dados sensiveis de curriculo)

---

## 10. PLANO DE ACAO IMEDIATO (PROXIMOS 30 DIAS)

### Semana 1: Fundacao Comercial

| Dia | Acao | Entregavel |
|-----|------|-----------|
| 1 | Gravar video demo do produto (screencast 2-3 min) | Video MP4 + upload YouTube |
| 1 | Criar perfil LinkedIn da empresa | Pagina Applin no LinkedIn |
| 2 | Criar conta Instagram @applin.com.br | Perfil configurado |
| 2 | Criar conta TikTok @applin | Perfil configurado |
| 3 | Escrever pitch deck (10 slides) | PDF/Google Slides |
| 4 | Criar one-pager (1 pagina PDF) | PDF para envio |
| 5 | Cadastrar em 3 diretorios de IA | Listagens ativas |

### Semana 2: Primeiros Usuarios Reais

| Dia | Acao | Entregavel |
|-----|------|-----------|
| 6 | Enviar para 30 contatos pessoais via WhatsApp | 30 mensagens enviadas |
| 7 | Primeiro post LinkedIn (antes/depois de curriculo) | Post publicado |
| 8 | Primeiro video TikTok/Reels | Video publicado |
| 9 | Postar em 3 grupos Facebook de emprego | 3 posts |
| 10 | Postar no r/brdev com case real | 1 post Reddit |

### Semana 3: Iteracao e Feedback

| Dia | Acao | Entregavel |
|-----|------|-----------|
| 11-12 | Coletar feedback dos primeiros usuarios | 5+ feedbacks |
| 13 | Ajustar produto baseado em feedback | Fixes deployados |
| 14 | Segundo post LinkedIn + video | Conteudo publicado |
| 15 | Substituir depoimentos ficticios por reais | Landing atualizada |

### Semana 4: Otimizacao e Escala

| Dia | Acao | Entregavel |
|-----|------|-----------|
| 16-17 | Analisar metricas (conversao, drop-off) | Relatorio de metricas |
| 18 | Otimizar landing page baseado em dados | Ajustes implementados |
| 19 | Preparar lancamento Product Hunt | Pagina PH pronta |
| 20 | Lancar no Product Hunt | Lancamento ativo |

---

## 11. PITCH DECK SUGERIDO (10 SLIDES)

### Estrutura Recomendada

| Slide | Titulo | Conteudo |
|-------|--------|----------|
| 1 | Capa | Logo + "Curriculo adaptado para cada vaga com IA" |
| 2 | Problema | 75% descartados por ATS + 6 segundos do recrutador |
| 3 | Solucao | Cole a vaga -> Envie CV -> Receba versao otimizada |
| 4 | Demo | Screenshots: input -> preview -> score -> PDF |
| 5 | Como Funciona | 4 passos visuais do fluxo |
| 6 | Diferenciais | Tabela vs concorrentes |
| 7 | Modelo de Negocio | Creditos + precos + unit economics |
| 8 | Mercado | TAM/SAM/SOM Brasil + expansao |
| 9 | Tracao | Metricas atuais + roadmap |
| 10 | CTA | "Teste gratis em app.applin.com.br" |

---

## 12. METRICAS DE ACOMPANHAMENTO (DASHBOARD DE VENDAS)

### KPIs Primarios

| KPI | Frequencia | Meta Inicial |
|-----|-----------|--------------|
| Receita Mensal (MRR) | Semanal | R$200 (mes 1) |
| Novos cadastros | Diario | 2/dia |
| Taxa conversao free->paid | Semanal | 20% |
| Curriculos gerados/dia | Diario | 5 |
| Ticket medio | Semanal | R$19,90 |

### KPIs Secundarios

| KPI | Frequencia | Meta |
|-----|-----------|------|
| Visitantes unicos landing | Semanal | 500/semana |
| Bounce rate landing | Semanal | < 60% |
| Tempo medio na landing | Semanal | > 2 min |
| Cliques no CTA "Comecar gratis" | Diario | 15% dos visitantes |
| Taxa de conclusao do primeiro curriculo | Semanal | 70% dos cadastros |
| Recompra (2+ transacoes) | Mensal | 15% |

---

## 13. RISCOS COMERCIAIS E MITIGACAO

| Risco | Probabilidade | Impacto | Mitigacao |
|-------|--------------|---------|-----------|
| Ninguem paga apos o gratis | Alta | Critico | Garantir que o primeiro curriculo entregue WOW; follow-up por email |
| Depoimentos ficticios descobertos | Media | Alto | Substituir por reais ASAP; usar iniciais reais de testadores |
| Custo Gemini escala mais que receita | Baixa | Alto | Monitorar custo/geracao; cache de prompts similares |
| Concorrente lanca produto similar BR | Media | Medio | Velocidade de execucao; construir marca e comunidade |
| Problemas tecnicos no lancamento | Media | Alto | Testar fluxo completo; monitoramento Telegram ativo |
| LGPD / dados sensiveis | Baixa | Alto | Politica de privacidade clara; nao usar dados para treino |

---

## 14. ROADMAP COMERCIAL (6 MESES)

```
MES 1: Validacao
├── Primeiros 50 usuarios
├── 10 pagantes
├── Materiais de venda prontos
├── Presenca em 5+ plataformas
└── R$200 receita

MES 2: Tracao Inicial
├── 150 usuarios
├── 30 pagantes
├── 3 depoimentos reais
├── SEO: 3 artigos publicados
└── R$600 receita

MES 3: Crescimento Organico
├── 300 usuarios
├── 60 pagantes
├── Programa de indicacao ativo
├── 2 parcerias (influencer/universidade)
└── R$1.500 receita

MES 4: Escala Paga
├── 600 usuarios
├── 120 pagantes
├── Google Ads ativo (R$500 budget)
├── Product Hunt lancado
└── R$3.000 receita

MES 5: Otimizacao
├── 900 usuarios
├── 180 pagantes
├── A/B tests na landing
├── Email marketing ativo
└── R$4.500 receita

MES 6: Consolidacao
├── 1.200 usuarios
├── 250 pagantes
├── Break-even operacional
├── Expansao PT/ES iniciada
└── R$6.000 receita
```

---

## 15. CONCLUSAO E PROXIMOS PASSOS CRITICOS

### O Applin esta pronto para vender?

**Sim, com ressalvas.** O produto esta funcional, o checkout funciona, a proposta de valor e clara. O que falta nao e produto — e distribuicao e materiais de apoio.

### Top 5 Acoes Mais Urgentes

| # | Acao | Por que | Prazo |
|---|------|---------|-------|
| 1 | Gravar video demo de 2 minutos | Sem video, ninguem entende o produto rapido | 3 dias |
| 2 | Enviar para 30 pessoas da rede pessoal | Primeiros usuarios reais = feedback + prova social | 5 dias |
| 3 | Criar perfis LinkedIn/Instagram/TikTok | Sem presenca digital = invisivel | 3 dias |
| 4 | Substituir depoimentos ficticios por reais | Credibilidade e tudo no inicio | 2 semanas |
| 5 | Definir meta semanal e acompanhar | Sem meta = sem direcao | Hoje |

### Mensagem Final

O Applin tem um produto solido, uma proposta de valor diferenciada e um mercado enorme. O gap atual e 100% comercial: falta colocar o produto na frente das pessoas certas com a mensagem certa. Os primeiros 30 dias de execucao comercial vao definir a trajetoria do produto.

**A regra de ouro:** Cada dia sem usuario real e um dia de aprendizado perdido. Lance imperfeito, itere rapido.

---

## ANEXOS

### A. URLs e Contatos

| Item | Valor |
|------|-------|
| Produto | https://applin.com.br/app |
| Landing Page | https://applin.com.br/curriculo-com-ia |
| Precos | https://applin.com.br/precos |
| Suporte WhatsApp | https://wa.me/558796561296 |
| Email Suporte | suporte@applin.com.br |

### B. Stack Tecnica Resumida

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js 16 + React 19 + TailwindCSS 4 + Zustand |
| Backend | NestJS + TypeScript |
| IA | Google Gemini 2.5 Flash |
| Banco de Dados | AWS DynamoDB |
| Armazenamento | AWS S3 |
| PDF | Gotenberg (HTML -> PDF) |
| Pagamento | Mercado Pago |
| Infra | AWS (Terraform) |
| Auth | JWT + Google OAuth |

### C. Estrutura da Landing Page Atual

1. Hero Section (headline + CTA + visual do produto)
2. Social Proof Bar (empresas: Google, Nubank, iFood, etc.)
3. Secao de Dor (3 cards de problemas)
4. Antes vs Depois (comparacao visual)
5. Como Funciona (4 passos)
6. Preview da Analise (ATS score + relatorio)
7. 3 Opcoes de Uso (cenarios)
8. Conversao para Entrevistas
9. Depoimentos (11 testimonials)
10. Templates/Modelos
11. Para Quem E (audiencia)
12. Precos (3 pacotes na landing)
13. CTA Banner
14. FAQ (12 perguntas)
15. Reforco de Mensagem
16. CTA Final

---

*Documento gerado em Maio 2026. Atualizar mensalmente com metricas reais.*