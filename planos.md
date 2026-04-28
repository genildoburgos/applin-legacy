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
- Tooltip "créditos nunca expiram" com explicação curta.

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
- Incluir "sem renovação automática" (se aplicável).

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

## Backlog técnico recomendado
1. Extrair `PlanCard` reutilizável com variações de estado (`default`, `popular`, `processing`, `disabled`).
2. Criar helper de pricing (`price per credit`, `savings label`).
3. Implementar camada de toast com padrão para erros de checkout.
4. Instrumentar eventos de funil de compra.

---

## Métricas para validar melhora
- CTR por pacote.
- Taxa de início de checkout (`checkout_start / paywall_view`).
- Taxa de sucesso de checkout.
- Taxa de abandono por pacote.
- Tempo médio para decisão.

---

## Plano de execução sugerido (2 sprints)

### Sprint 1
1. Refino de copy contextual.
2. `price per credit` + badge de economia.
3. Toasts e recuperação de erro.
4. Loading com skeleton.

### Sprint 2
1. Bloco comparativo de planos.
2. Telemetria de funil.
3. Ajustes de acessibilidade e legibilidade.
4. Testes A/B iniciais.

---

## Critério de pronto (DoD)
- Usuário entende rapidamente qual pacote escolher e por quê.
- Falhas de checkout têm recuperação clara.
- Tela mantém consistência visual e acessibilidade básica.
- Métricas de funil disponíveis para evolução contínua.
