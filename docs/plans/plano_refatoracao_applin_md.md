# Plano prático de refatoração da página Applin

## Versão atualizada com estratégia de planos e conversão

**Produto:** Applin — SaaS de currículos adaptados por IA  
**Objetivo:** aumentar ativação, download e conversão paga com uma página mais clara, mais enxuta e alinhada à nova estratégia de planos.  
**Estratégia comercial atual:** 1 teste grátis por conta + pacotes pagos de 1, 3 e 5 currículos adaptados.  
**Status recomendado:** teste de MVP por 7 a 14 dias.

---

# 1. Resumo executivo

A página atual do Applin já comunica bem a proposta principal: adaptar currículos para vagas usando IA. A identidade visual está mais forte, o produto parece mais real e a página possui seções importantes como hero, funcionamento, antes/depois, modelos, ATS, planos e FAQ.

A próxima refatoração não deve reconstruir tudo do zero. O foco deve ser ajustar a jornada para converter melhor.

A nova estratégia muda um ponto central: a página não deve vender “créditos” como conceito principal. Ela deve vender o resultado concreto:

> Currículos adaptados para vagas reais, editáveis e prontos para baixar em PDF.

A palavra “crédito” pode continuar existindo em texto secundário, mas a comunicação principal deve usar “currículos adaptados”.

---

# 2. Decisão estratégica de planos

## Nova tabela recomendada

| Plano | Quantidade | Preço beta | Posicionamento | CTA recomendado |
|---|---:|---:|---|---|
| Aplicação única | 1 currículo adaptado | R$ 9,90 | Para uma vaga específica | Gerar 1 currículo |
| Mais escolhido | 3 currículos adaptados | R$ 19,90 | Principal opção paga | Comprar 3 currículos |
| Melhor para candidaturas | 5 currículos adaptados | R$ 29,90 | Para candidaturas da semana | Comprar 5 currículos |

## Regra de comunicação

Usar na interface principal:

> currículos adaptados

Explicar em texto secundário:

> 1 crédito = 1 currículo adaptado para uma vaga específica.

## Decisão importante

Não vender assinatura recorrente neste momento. A estratégia recomendada para o MVP é manter pacotes simples, fáceis de entender e com compra direta.

---

# 3. Estratégia de teste grátis

## Regras do teste grátis

- 1 teste grátis por conta;
- validade de 7 dias;
- inclui geração, revisão, edição e download em PDF;
- deve funcionar como ativação, não como substituto da compra;
- após o uso gratuito, exibir upsell contextual para pacotes pagos.

## Promessa correta do grátis

A promessa não deve ser apenas:

> Ganhe um currículo grátis.

A promessa melhor é:

> Veja a diferença entre seu currículo atual e uma versão adaptada para uma vaga real.

## Copy recomendada para o teste grátis

> Gere 1 currículo grátis durante a fase beta. Envie seu currículo atual, cole a descrição da vaga, revise o resultado, edite e baixe em PDF.

## CTA recomendado

> Gerar meu currículo grátis

## Microcopy abaixo do CTA

> Grátis por 7 dias. Depois, você pode comprar pacotes para adaptar currículos para outras vagas.

---

# 4. Posicionamento de preço beta

## Recomendação

Comunicar os valores como preço beta ou preço de lançamento.

## Usar

> Preço beta: R$ 19,90

ou

> Preço de lançamento: R$ 19,90

## Evitar

> De R$ 39,90 por R$ 19,90

Esse tipo de desconto só deve ser usado se o preço anterior realmente tiver sido praticado.

## Copy recomendada para o plano principal

**Mais escolhido**  
**3 currículos adaptados para vagas reais**  
Preço beta: **R$ 19,90**  
Preço regular previsto: R$ 39,90  
Economize durante a fase beta.

CTA:

> Comprar 3 currículos

---

# 5. Nova arquitetura recomendada da landing page

A página deve seguir uma jornada simples:

1. Hero com teste grátis e promessa clara
2. Como funciona em 3 passos
3. Resultado na prática
4. Antes/depois: currículo genérico vs. currículo direcionado
5. Benefícios principais
6. Explicação simples sobre ATS
7. Fazendo sozinho vs. com Applin
8. Modelos de currículo
9. Planos pagos
10. FAQ enxuto
11. CTA final

---

# 6. Hero principal

## Status atual

O hero atual tem uma promessa forte: adaptar currículo para qualquer vaga em segundos. A nova estratégia, porém, precisa destacar melhor o teste grátis e a entrega em PDF.

## Objetivo do hero

Fazer o visitante entender em poucos segundos:

- o que o Applin faz;
- como funciona;
- que existe 1 teste grátis;
- que o resultado pode ser revisado, editado e baixado em PDF.

## Copy recomendada

### Headline

> Crie um currículo adaptado para a vaga em minutos

### Subheadline

> Envie seu currículo atual, cole a descrição da vaga e receba uma versão moderna, editável e otimizada para ATS.

### Linha de ativação

> Beta gratuito por tempo limitado: gere 1 currículo grátis, revise, edite e baixe em PDF.

### CTA principal

> Gerar meu currículo grátis

### CTA secundário

> Ver como funciona

### Microcopy abaixo do CTA

> Ideal para quem está se candidatando para estágio, vaga júnior ou recolocação. Cada nova vaga pode precisar de uma versão diferente do currículo.

## Checklist de implementação

- [ ] Trocar o CTA principal do hero para “Gerar meu currículo grátis”
- [ ] Inserir menção clara ao beta gratuito
- [ ] Explicar que o grátis inclui revisar, editar e baixar em PDF
- [ ] Evitar contador regressivo falso
- [ ] Evitar escassez falsa como “primeiros 1000 usuários” sem controle real
- [ ] Manter a promessa principal curta e objetiva

---

# 7. Seção “Como funciona”

## Objetivo

Mostrar que o processo é simples e que o usuário não precisa reescrever tudo manualmente.

## Estrutura recomendada

### Título

> Como funciona

### Passo 1

**Envie seu currículo atual**  
Use o currículo que você já tem.

### Passo 2

**Cole a descrição da vaga**  
O Applin analisa o que a empresa está procurando.

### Passo 3

**Receba uma versão adaptada**  
Revise, edite e baixe seu currículo em PDF.

## CTA após a seção

> Gerar meu currículo grátis

## Checklist

- [ ] Reduzir para 3 passos
- [ ] Evitar explicações longas nos cards
- [ ] Mencionar PDF no terceiro passo
- [ ] Inserir CTA logo após a seção
- [ ] Não usar linguagem técnica aqui

---

# 8. Seção “Resultado na prática”

## Objetivo

Tangibilizar o produto antes de explicar demais.

O usuário precisa ver o que recebe. Esta seção deve mostrar a entrega final ou uma prévia clara do currículo gerado.

## Sugestão de título

> Veja como fica um currículo adaptado

## Sugestão de subtítulo

> O Applin transforma seu currículo atual em uma versão mais alinhada com a vaga, pronta para revisar, editar e baixar.

## Elementos recomendados

- print grande do currículo gerado;
- indicação de palavras-chave destacadas;
- botão para ampliar exemplo;
- etiqueta visual: “versão adaptada para a vaga”.

## Checklist

- [ ] Usar imagem grande e legível
- [ ] Mostrar exemplo realista
- [ ] Destacar que o resultado é editável
- [ ] Destacar que pode baixar em PDF
- [ ] Evitar prints pequenos demais

---

# 9. Seção “De currículo genérico a currículo direcionado”

## Status atual

Essa seção é importante e deve ser mantida. Ela mostra a transformação central do produto.

## Ação recomendada

Transformar a seção em um antes/depois mais visual e menos textual.

## Título recomendado

> De currículo genérico a currículo direcionado

## Estrutura recomendada

| Antes | Depois |
|---|---|
| Texto genérico para várias vagas | Texto adaptado para uma vaga específica |
| Poucas palavras-chave da descrição | Termos mais alinhados ao anúncio |
| Experiências pouco priorizadas | Experiências reorganizadas por relevância |
| Leitura menos objetiva | Currículo mais claro para recrutadores |

## Checklist

- [ ] Reduzir blocos longos de texto
- [ ] Usar comparação lado a lado
- [ ] Destacar palavras-chave em roxo ou azul
- [ ] Inserir CTA após a seção
- [ ] Não prometer entrevista garantida

---

# 10. Seção de benefícios principais

## Objetivo

Substituir seções repetidas por um bloco único e direto.

A página atual possui ideias próximas em seções como “Qualidades que impressionam recrutadores” e “O que o Applin adiciona no seu currículo?”. Essas seções podem ser fundidas.

## Novo título recomendado

> O que melhora no seu currículo

## Benefícios recomendados

- adaptação para uma vaga específica;
- palavras-chave mais alinhadas ao anúncio;
- estrutura mais clara para recrutadores;
- linguagem mais objetiva;
- destaque para experiências relevantes;
- currículo editável e pronto para baixar em PDF.

## Sugestão de copy introdutória

> O Applin não inventa experiências. Ele usa as informações do seu currículo para criar uma versão mais clara, direcionada e compatível com a vaga escolhida.

## Checklist

- [ ] Fundir “Qualidades” e “O que o Applin adiciona”
- [ ] Manter no máximo 6 benefícios
- [ ] Conectar benefícios ao resultado final
- [ ] Evitar repetir o que já aparece no “Como funciona”

---

# 11. Seção sobre ATS

## Objetivo

Educar sem assustar ou parecer técnico demais.

## Título recomendado

> Seu currículo pode ser filtrado antes de chegar ao recrutador

## Copy recomendada

> Muitas empresas usam sistemas automáticos para organizar candidaturas. Esses sistemas procuram termos, experiências e informações compatíveis com a vaga. O Applin ajuda a adaptar seu currículo para que ele fique mais alinhado com esses critérios.

## O que evitar

Não usar promessas como:

- “passe em qualquer ATS”;
- “garanta sua entrevista”;
- “nunca mais seja rejeitado”.

## Checklist

- [ ] Explicar ATS em linguagem simples
- [ ] Conectar ATS a palavras-chave e estrutura
- [ ] Manter a seção curta
- [ ] Evitar tom técnico excessivo
- [ ] Evitar garantia de resultado

---

# 12. Seção “Fazendo sozinho vs. com Applin”

## Status atual

Esta é uma das seções mais úteis da página. Deve ser mantida, mas com texto curto.

## Título recomendado

> Fazendo sozinho vs. com Applin

## Estrutura recomendada

| Fazendo sozinho | Com Applin |
|---|---|
| Você interpreta cada vaga manualmente | O Applin identifica os pontos importantes da vaga |
| Pode esquecer palavras-chave relevantes | O currículo recebe termos mais alinhados |
| Leva tempo para adaptar cada candidatura | Você gera uma versão direcionada em minutos |
| O currículo pode ficar genérico | O texto fica mais específico para a oportunidade |

## CTA após a seção

> Gerar meu currículo grátis

## Checklist

- [ ] Manter a comparação
- [ ] Usar frases curtas
- [ ] Dar mais destaque visual ao lado “Com Applin”
- [ ] Inserir CTA depois da comparação

---

# 13. Seção de modelos

## Status atual

A seção de modelos ajuda a mostrar produto real. Deve permanecer.

## Título recomendado

> Escolha um modelo e baixe seu currículo em PDF

## Subtítulo recomendado

> Depois da adaptação, você pode revisar o texto, escolher um modelo profissional e baixar uma versão pronta para enviar.

## Checklist

- [ ] Aumentar legibilidade dos modelos
- [ ] Garantir visualização boa no mobile
- [ ] Indicar se os modelos são editáveis
- [ ] Mencionar download em PDF
- [ ] Destacar modelos mais usados, se houver dados

---

# 14. Nova seção de planos

## Objetivo

Converter usuários ativados ou convencidos em compra paga sem confusão.

A tela de planos deve vender quantos currículos o usuário quer adaptar, não quantos créditos ele quer comprar.

## Título recomendado

> Escolha quantos currículos quer adaptar

## Subtítulo recomendado

> Cada crédito gera 1 currículo otimizado para uma vaga específica. Você pode revisar, editar e baixar em PDF.

## Texto de validade

> Créditos pagos são válidos por 30 dias. Cada nova compra renova a validade dos créditos ativos por mais 30 dias.

## Cards de planos

### Plano 1 — Aplicação única

**1 currículo adaptado**  
Para quem quer adaptar o currículo para uma vaga específica.

Preço beta: **R$ 9,90**

Inclui:

- 1 currículo adaptado para uma vaga;
- revisão e edição;
- download em PDF;
- validade de 30 dias.

CTA:

> Gerar 1 currículo

---

### Plano 2 — Mais escolhido

**3 currículos adaptados**  
Para quem vai se candidatar para mais de uma vaga.

Preço beta: **R$ 19,90**  
Preço regular previsto: R$ 39,90

Inclui:

- 3 currículos adaptados para vagas diferentes;
- revisão e edição;
- download em PDF;
- validade de 30 dias;
- melhor custo-benefício para busca ativa.

CTA:

> Comprar 3 currículos

Selo recomendado:

> Mais escolhido

---

### Plano 3 — Melhor para candidaturas

**5 currículos adaptados**  
Para quem está se candidatando para várias vagas na semana.

Preço beta: **R$ 29,90**

Inclui:

- 5 currículos adaptados para vagas diferentes;
- revisão e edição;
- download em PDF;
- validade de 30 dias;
- indicado para candidaturas frequentes.

CTA:

> Comprar 5 currículos

Selo opcional:

> Melhor para candidaturas

## Checklist

- [ ] Destacar o plano de 3 currículos como principal
- [ ] Usar “currículos adaptados” nos cards
- [ ] Explicar créditos apenas no subtítulo
- [ ] Evitar botão “Comprar créditos”
- [ ] Evitar botão “Assinar”
- [ ] Mostrar validade dos créditos
- [ ] Comunicar preço beta com transparência
- [ ] Não usar desconto falso

---

# 15. Upsell após teste grátis

## Momento do upsell

Depois que o usuário gerar, revisar ou baixar o currículo gratuito.

## Objetivo

Conectar o comportamento gratuito ao comportamento pago:

> Cada nova vaga pode precisar de uma versão diferente do currículo.

## Copy recomendada

### Título

> Seu currículo está pronto

### Texto

> Este currículo foi adaptado para a vaga enviada. Vai se candidatar para outras vagas? Gere versões diferentes para cada descrição e aumente a compatibilidade do seu currículo.

### CTAs

> Gerar outro currículo

> Comprar pacote com 3 currículos

## Checklist

- [ ] Exibir upsell após geração ou download concluído
- [ ] Priorizar o pacote de 3 currículos
- [ ] Não bloquear a experiência gratuita antes do download
- [ ] Explicar por que outra vaga precisa de outra versão
- [ ] Evitar tom agressivo de venda

---

# 16. FAQ enxuto com nova estratégia

## Objetivo

Remover objeções reais de compra sem transformar o FAQ em uma enciclopédia.

## Perguntas recomendadas

### 1. O primeiro currículo é grátis?

Sim. Durante a fase beta, você pode gerar 1 currículo grátis por conta. O crédito grátis é válido por 7 dias.

### 2. O que está incluso no currículo grátis?

A geração do currículo adaptado, revisão, edição e download em PDF.

### 3. Como funcionam os créditos?

Cada crédito gera 1 currículo adaptado para uma vaga específica. Na página, chamamos isso de “currículos adaptados” para facilitar o entendimento.

### 4. Qual é a validade dos créditos pagos?

Créditos pagos são válidos por 30 dias. Cada nova compra renova a validade dos créditos ativos por mais 30 dias.

### 5. O Applin garante que vou conseguir entrevista?

Não. O Applin ajuda a adaptar seu currículo para cada vaga, mas a decisão depende da empresa, da concorrência e da compatibilidade do seu perfil com a oportunidade.

### 6. O Applin inventa experiências no meu currículo?

Não. Ele usa as informações reais do seu currículo e ajuda a apresentá-las de forma mais clara, objetiva e direcionada.

### 7. O que é ATS?

ATS é um sistema usado por empresas para organizar e filtrar candidaturas. Ele pode analisar palavras-chave, experiências e informações do currículo.

### 8. Posso editar o currículo antes de baixar?

Sim. Você pode revisar e editar o currículo antes de baixar em PDF.

### 9. Posso usar o mesmo currículo para várias vagas?

Pode, mas o ideal é adaptar uma versão para cada vaga importante. Cada descrição pode ter palavras-chave e requisitos diferentes.

### 10. O pagamento é assinatura?

Não neste momento. O Applin trabalha com pacotes de currículos adaptados, sem assinatura recorrente.

## Checklist

- [ ] Atualizar FAQ com teste grátis e validade
- [ ] Explicar créditos de forma simples
- [ ] Esclarecer que não é assinatura
- [ ] Explicar que não há garantia de entrevista
- [ ] Manter respostas curtas

---

# 17. Seções a manter, refatorar ou remover

## Manter

### Hero

Manter, mas atualizar para destacar teste grátis, beta e PDF.

### Como funciona

Manter como uma seção de 3 passos.

### Antes/depois

Manter, pois mostra a transformação central.

### Modelos

Manter, pois tangibiliza a entrega.

### Fazendo sozinho vs. com Applin

Manter, pois mostra o custo de continuar manualmente.

### ATS

Manter, mas curto e simples.

### Planos

Manter e reformular com os pacotes de 1, 3 e 5 currículos.

### FAQ

Manter, mas atualizar com dúvidas sobre grátis, créditos, validade e assinatura.

---

## Refatorar

### “Qualidades que impressionam recrutadores”

Fundir com benefícios principais.

### “O currículo perfeito em segundos”

Trocar por uma promessa mais crível, como “currículo mais alinhado à vaga”.

### “O que o Applin adiciona no seu currículo?”

Fundir com benefícios principais.

### Tela de planos

Trocar comunicação baseada em créditos por comunicação baseada em currículos adaptados.

---

## Remover ou mover para FAQ

### “Quem o Applin NÃO é para mim?”

Mover para perguntas específicas no FAQ, como:

- O Applin garante entrevista?
- O Applin inventa experiências?
- Preciso revisar o currículo antes de enviar?

### Escassez falsa

Remover qualquer contador, limite de vagas ou promessa de usuários limitados que não seja controlada de verdade.

### Pacote de 10 créditos

Não usar como pacote principal neste momento.

---

# 18. Regras de implementação do produto

## Regras principais

- A fonte de verdade no frontend deve ser `credits` e `creditsExpiry`.
- Os pacotes devem vir de `GET /app/config`.
- Evitar preços hardcoded em lógica de negócio.
- Antes de gerar currículo, validar créditos com o backend.
- Antes de exportar PDF, validar créditos com o backend.
- Crédito grátis: 1 por conta, expira em 7 dias.
- Créditos pagos: expiram em 30 dias.
- Nova compra renova a validade dos créditos ativos por mais 30 dias.
- A interface deve mostrar claramente a validade dos créditos.

## Checklist técnico

- [ ] Implementar pacotes via configuração dinâmica
- [ ] Validar crédito antes da geração
- [ ] Validar crédito antes do download em PDF
- [ ] Mostrar validade do crédito grátis
- [ ] Mostrar validade dos créditos pagos
- [ ] Renovar validade dos créditos ativos após nova compra
- [ ] Registrar eventos de funil

---

# 19. Eventos e métricas de conversão

## Funil principal

1. `visitou_landing`
2. `clicou_cta_gratis`
3. `criou_conta`
4. `geracao_concluida`
5. `download_concluido`
6. `visualizou_planos`
7. `clicou_comprar`
8. `checkout_iniciado`
9. `compra_concluida`

## Métrica prioritária atual

> `geracao_concluida` → `download_concluido`

Antes de otimizar compra, é importante validar se o usuário consegue chegar ao resultado final.

## Segunda métrica prioritária

> `download_concluido` → `tentativa_compra`

Essa métrica mostra se o currículo gratuito gera vontade de comprar novos currículos.

## Métricas adicionais

- taxa de clique no CTA do hero;
- conversão de visitante para conta;
- taxa de geração concluída;
- taxa de download concluído;
- visualização da seção de planos;
- clique no plano de 3 currículos;
- abandono no checkout;
- compra concluída por tipo de pacote;
- uso de créditos pagos após compra.

---

# 20. Experimento recomendado

## Hipótese

A tabela de 1, 3 e 5 currículos adaptados, com destaque para o pacote de 3, será mais fácil de entender e converterá melhor do que uma comunicação baseada em créditos abstratos.

## Duração

7 a 14 dias ou até atingir amostra mínima suficiente.

## Variante recomendada

- 1 currículo adaptado — R$ 9,90
- 3 currículos adaptados — R$ 19,90 — Mais escolhido
- 5 currículos adaptados — R$ 29,90

## Comparar contra

A versão anterior com pacotes de 1, 3 e 10 créditos.

## Critérios de sucesso

- aumento em `clicou_cta_gratis`;
- aumento em `geracao_concluida`;
- aumento em `download_concluido`;
- aumento em `visualizou_planos` após download;
- aumento em `compra_concluida`;
- maior participação do plano de 3 currículos nas compras.

---

# 21. Testes A/B recomendados

## Teste 1 — Headline do hero

### Variante A

> Crie um currículo adaptado para a vaga em minutos

### Variante B

> Pare de enviar o mesmo currículo para todas as vagas

## Teste 2 — CTA principal

### Variante A

> Gerar meu currículo grátis

### Variante B

> Adaptar currículo grátis

## Teste 3 — Comunicação dos planos

### Variante A

> 3 currículos adaptados

### Variante B

> 3 créditos para currículos

Hipótese: “currículos adaptados” deve converter melhor.

## Teste 4 — Selo do plano principal

### Variante A

> Mais escolhido

### Variante B

> Melhor custo-benefício

## Teste 5 — Ordem das seções

### Variante A

Hero → Como funciona → Resultado → Antes/depois → Planos

### Variante B

Hero → Resultado → Como funciona → Antes/depois → Planos

---

# 22. Decisões negativas

Não implementar nesta fase:

- pacote de 10 créditos como opção principal;
- assinatura recorrente;
- contador regressivo falso;
- limite de usuários sem controle real;
- desconto “de/por” sem preço anterior praticado;
- comunicação baseada apenas em créditos;
- bloqueio agressivo antes do usuário baixar o currículo grátis;
- promessa de entrevista garantida;
- promessa de passar em qualquer ATS.

---

# 23. Ordem prática de implementação

## Fase 1 — Copy e estrutura da landing page

Prazo sugerido: 1 dia

- [ ] Atualizar hero com teste grátis e PDF
- [ ] Trocar CTA principal para “Gerar meu currículo grátis”
- [ ] Reescrever “Como funciona” em 3 passos
- [ ] Fundir seções repetidas de benefícios
- [ ] Atualizar seção de ATS
- [ ] Atualizar FAQ com grátis, créditos, validade e assinatura

## Fase 2 — Nova tela de planos

Prazo sugerido: 1 dia

- [ ] Criar cards de 1, 3 e 5 currículos adaptados
- [ ] Destacar plano de 3 como “Mais escolhido”
- [ ] Adicionar preço beta
- [ ] Explicar validade dos créditos pagos
- [ ] Trocar botões genéricos por CTAs específicos
- [ ] Remover pacote de 10 créditos

## Fase 3 — Produto e backend

Prazo sugerido: 1 a 3 dias

- [ ] Garantir pacotes via `GET /app/config`
- [ ] Validar `credits` antes de gerar currículo
- [ ] Validar `credits` antes de exportar PDF
- [ ] Implementar `creditsExpiry`
- [ ] Exibir validade dos créditos na interface
- [ ] Renovar validade após nova compra

## Fase 4 — Upsell pós-download

Prazo sugerido: 1 dia

- [ ] Criar modal ou bloco após download concluído
- [ ] Destacar pacote de 3 currículos
- [ ] Explicar que cada vaga pode precisar de uma versão diferente
- [ ] Medir cliques no upsell

## Fase 5 — Analytics e validação

Prazo sugerido: contínuo

- [ ] Implementar eventos do funil
- [ ] Medir geração concluída para download concluído
- [ ] Medir download concluído para compra
- [ ] Comparar pacotes vendidos
- [ ] Rodar experimento por 7 a 14 dias

---

# 24. Copy final consolidada

## Hero

> Crie um currículo adaptado para a vaga em minutos

> Envie seu currículo atual, cole a descrição da vaga e receba uma versão moderna, editável e otimizada para ATS.

> Beta gratuito por tempo limitado: gere 1 currículo grátis, revise, edite e baixe em PDF.

CTA:

> Gerar meu currículo grátis

## Planos

> Escolha quantos currículos quer adaptar

> Cada crédito gera 1 currículo otimizado para uma vaga específica. Você pode revisar, editar e baixar em PDF.

## Upsell

> Seu currículo está pronto.

> Este currículo foi adaptado para a vaga enviada. Vai se candidatar para outras vagas? Gere versões diferentes para cada descrição e aumente a compatibilidade do seu currículo.

CTA principal:

> Comprar pacote com 3 currículos

CTA secundário:

> Gerar outro currículo

## Frase de confiança

> O Applin não garante entrevistas, mas ajuda você a apresentar seu currículo de forma mais estratégica para cada oportunidade.

---

# 25. Prioridade máxima

A prioridade agora é alinhar página, produto e oferta.

A página deve conduzir o usuário para este raciocínio:

> Eu posso testar grátis, ver a diferença no meu currículo, baixar em PDF e, se for me candidatar para outras vagas, comprar um pacote simples de 3 ou 5 currículos adaptados.

A refatoração deve reduzir atrito em três pontos:

1. entender o produto;
2. chegar ao primeiro currículo grátis;
3. comprar novos currículos após perceber valor.

A métrica mais importante no início não é só compra. É ativação real:

> usuário gera currículo → revisa → baixa em PDF.

Depois disso, a página e o produto devem mostrar naturalmente que cada nova vaga merece uma versão própria do currículo.

