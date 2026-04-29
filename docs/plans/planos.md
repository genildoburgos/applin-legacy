# Plano de Melhorias - Planos (`/app?state=PAYWALL`)

## Escopo analisado
- `src/components/app/PaywallState.tsx`
- Integrações: `appService.getConfig`, `billingService.createCheckout`

## Objetivo
Melhorar conversão, clareza comercial e confiança na tela de planos, com foco em:
- Decisão mais rápida entre pacotes.
- Menos fricção no checkout.
- Transparência de valor (o que o usuário ganha agora).

---

## Diagnóstico atual (UX e Design)

### Pontos fortes
- Contexto inicial de créditos/plano atual.
- Cards de pacotes com destaque para plano popular.
- CTA direto para checkout.

### Principais gaps
1. Mensagem de valor pouco personalizada
- Tela diferencia `hasResumeReady`, mas copy ainda genérica para cenários distintos.

2. Comparação entre planos limitada
- Usuário vê preço e créditos, mas faltam "economia por crédito" e recomendação objetiva.

3. Feedback de erro no checkout fraco
- Uso de `alert()` em falha de checkout.
- Sem sugestão de recuperação (tentar de novo, suporte, fallback).

4. Acessibilidade e legibilidade
- Muito texto em uppercase pequeno (`tracking` alto), impacto em leitura.
- Sem `aria-live` para estado de processamento.

5. Estado de loading sem contexto
- Spinner sem skeleton de cards ou previsão de carregamento.

---

## Plano de melhorias (priorizado)

## Fase 1 - Conversão e clareza

### 1. Reforçar proposta de valor por cenário
- Se `hasResumeReady`: foco em "desbloquear exportação agora".
- Se não: foco em "gerar + exportar N currículos".
- Microcopy contextual no cabeçalho e nos CTAs.

### 2. Melhorar comparação dos pacotes
Adicionar nos cards:
- Custo por crédito (`R$/crédito`).
- Tag de economia no pacote popular.
- Tooltip "créditos expiram após 30 dias" com explicação curta (novo modelo TTL).

### 3. Feedback robusto de checkout
- Substituir `alert()` por toast com ação de retry.
- Exibir estado por card (`Processando...`) + bloqueio seletivo.
- Mensagens de erro amigáveis por tipo (rede, indisponibilidade, timeout).

### 4. Carregamento mais informativo
- Skeleton dos cards durante `isLoading`.
- Placeholder de contexto (`carregando pacotes e preços`).

---

## Fase 2 - UX de decisão

### 5. Estrutura de comparação rápida
- Tabela compacta ou bloco comparativo abaixo dos cards.
- Itens comparáveis: créditos, custo unitário, melhor custo-benefício.

### 6. Segurança e confiança visuais
- Reforçar selo de segurança com copy objetiva.
- Incluir clareza de compra avulsa (pacotes de créditos).

### 7. Navegação de retorno
- CTA secundário claro: `Voltar para meus currículos`.
- Evitar sensação de bloqueio sem saída contextual.

---

## Fase 3 - Otimização orientada a dados

### 8. Telemetria de funil de compra
- `paywall_view`, `package_select`, `checkout_start`, `checkout_fail`, `checkout_success`.

### 9. Experimentos A/B
- Variação de copy de CTA e destaque de pacote.
- Teste de ordem de planos (popular no centro vs primeiro).

### 10. Retenção pós-falha
- Após erro, exibir ajuda contextual e canal de suporte.

---

## Transição para Modelo de Créditos com TTL

### 1. Estrutura de Dados e Persistência
- **DynamoDB (Entidade User):** Para o MVP, utilizaremos os campos na tabela User: `credits` (Number) e `creditsExpiry` (String ISO 8601).
- **Consistência Atômica:** Evitaremos uma tabela de transações complexa no MVP. A atualização no DynamoDB será feita usando `UpdateExpression` atômico (ex: `ADD credits :val SET creditsExpiry = :newExpiry`) para evitar condições de corrida.
- **Extensão de Validade na Compra:** A regra atrelada à nova compra estenderá o TTL de forma cumulativa ou fixa (ex: `novo_vencimento = max(hoje, creditsExpiry atual) + 30 dias`).

### 2. Lógica de Onboarding (Geração de Leads)
- **Injeção no Fluxo:** A atribuição dos 3 créditos gratuitos (`freeCreditsUsed = false`) ocorrerá no momento de registro (`users.service.ts` ou handler de criação Auth0/Google). 
- **TTL de Conversão Rápida:** Recomendado aplicar um TTL agressivo (ex: **7 dias**) aos créditos gratuitos. Isso instiga o Lead a testar a plataforma e tomar a decisão de compra rapidamente.

### 3. O "Paywall Guard" no Pipeline de 6 Etapas
- **Bloqueio Cirúrgico:** A validação de saldo e de TTL (`credits > 0` e `Date.now() < creditsExpiry`) não impedirá o Rascunho (Draft) ou o Preview visual. O usuário poderá testar todos os estilos de currículo grátis.
- **Barreira no PDF:** O bloqueio ocorrerá estritamente no momento do download/exportação do PDF (ex: `POST /resumes/:id/pdf`). Se expirado ou sem créditos, a API retorna erro (ex: `402 Payment Required` com o código `CREDITS_EXPIRED`).
- **Comunicação ao Front:** A rota `/me/credits` enviará no payload `credits` e `creditsExpiry`. O frontend lidará com essa data de forma antecipada.

### 4. Sincronização e Webhooks
- **Agnosticismo de Plano:** O webhook (`billing.service.ts`) não se preocupará com o "tipo" de plano (Classic, Elite). Ele apenas extrairá os metadados do pacote (1, 3 ou 10 créditos) via MercadoPago Webhook DTO, garantindo acoplamento frouxo com as decisões comerciais do JSON.
- **Concorrência Controlada:** O uso de `if_not_exists(credits, :zero) + :credits` no repositório de usuários garantirá que requisições duplicadas do webhook não sobrecrevam créditos erroneamente, adicionado o TTL correspondente.

### 5. Visibilidade e UX (Minimalismo Estético)
- **Status Sutil:** No Header ou Dropdown de Perfil, exibir de forma limpa: `⚡ 3 Créditos (Exp: 2d)`.
- **Gatilho de Urgência (Âmbar):** Quando restarem 3 dias ou menos, o indicador visual muda para a cor Âmbar (warning), mantendo a paleta de Carbono limpa, mas destacando a necessidade de ação imediata (FOMO).

### 6. Mensagem de Boas-Vindas
- **Clareza de Expirabilidade:** No primeiro acesso ou dashboard vazio, exibir um modal leve ou toast acolhedor, introduzindo o modelo de TTL:
*"Bem-vindo ao Applin! ⚡ Adicionamos 3 créditos gratuitos à sua conta para você testar nossa inteligência artificial. Seus créditos expiram em 7 dias, então crie agora seu currículo de alto impacto!"*

---

## Backlog técnico recomendado
1. Extrair `PlanCard` reutilizável com variações de estado (`default`, `popular`, `processing`, `disabled`).
2. Criar helper de pricing (`price per credit`, `savings label`).
3. Implementar camada de toast com padrão para erros de checkout.
4. Instrumentar eventos de funil de compra.
5. Adicionar `creditsExpiry` no User Entity e DTOs, validando a data no guard de exportação do PDF.

---

## Métricas para validar melhora
- CTR por pacote.
- Taxa de início de checkout (`checkout_start / paywall_view`).
- Taxa de sucesso de checkout.
- Taxa de abandono por pacote.
- Tempo médio para decisão.
- Taxa de Expiração (Usuários que perdem créditos sem usar).

---

## Plano de execução sugerido (2 sprints)

### Sprint 1
1. Refino de copy contextual e transição para o novo modelo de créditos.
2. Atualização dos campos de Banco de Dados (`creditsExpiry`).
3. Toasts, recuperação de erro e mensagem de boas-vindas com contagem de dias.
4. Barreira cirúrgica bloqueando apenas a exportação de PDF.

### Sprint 2
1. Bloco comparativo de planos.
2. Telemetria de funil e métricas de expiração.
3. Ajustes de acessibilidade e legibilidade.
4. Testes A/B iniciais.

---

## Critério de pronto (DoD)
- Usuário entende rapidamente qual pacote escolher e por quê (Foco em Créditos).
- Falhas de checkout têm recuperação clara.
- Tela mantém consistência visual e acessibilidade básica.
- Créditos são abatidos corretamente na exportação e o TTL é respeitado.
- Métricas de funil disponíveis para evolução contínua.