# Plano Mão na Massa — MVP Applin

## Status de execução (atualizado em 2026-05-05)

| Etapa | Status | Evidência |
|---|---|---|
| Etapa 0 — Baseline e diagnóstico | Feito | `docs/diagnostico_funil_mvp.md` criado e commitado |
| Etapa 1 — Pós-geração e download | Feito | CTA de download reforçado + eventos de download no frontend |
| Etapa 2 — Crédito e validação de inputs | Parcial | Modal de confirmação + limite/normalização de vaga + eventos; validações de arquivo ainda pendentes |
| Etapa 3 — Parsing PDF resiliente | Pendente | Não iniciado nesta rodada |
| Etapa 4 — Polling/créditos/401 | Pendente | Não iniciado nesta rodada |
| Etapa 5 — Webhook resiliente | Pendente | Não iniciado nesta rodada |
| Etapa 6 — UX estrutural Currículos/Conta | Pendente | Não iniciado nesta rodada |
| Etapa 7 — Landing/FAQ/ajuda | Pendente | Não iniciado nesta rodada |
| Etapa 8 — Estrutura técnica e deploy API | Pendente | Não iniciado nesta rodada |
| Etapa 9 — Consolidação de instrumentação | Pendente | Não iniciado nesta rodada |

## Itens excluídos desta rodada

- Nenhum item foi excluído do plano.
- O que não foi implementado permanece como pendente para próximas etapas.

## Objetivo
Executar o plano do MVP em ordem de impacto no funil real:

`gerar currículo -> revisar -> baixar PDF -> usar -> pagar -> voltar`

Este documento é operacional. Cada etapa já vem com um prompt pronto para agente de código.

## Regras de execução
1. Executar uma etapa por vez.
2. Só avançar após passar nos critérios de aceite da etapa atual.
3. Sempre entregar com testes mínimos e logs/analytics quando aplicável.
4. Ao final de cada etapa, registrar evidências no PR: prints, eventos, logs e testes.

## Etapa 0 — Baseline e diagnóstico rápido
Meta: mapear o estado atual antes de alterar comportamento.

Prompt para agente:
```text
Você é um agente de código full-stack no projeto Applin.

Objetivo:
Criar um diagnóstico rápido do funil atual (geração, preview, download, crédito, checkout) antes de mudanças.

Tarefas:
1. Mapear páginas, componentes, hooks e endpoints usados em:
   - geração de currículo
   - preview/edição
   - download de PDF
   - consumo de créditos
   - compra e retorno de checkout
2. Identificar onde analytics já existe e onde não existe.
3. Listar bugs prováveis já visíveis no código para:
   - CTA de download
   - polling excessivo
   - 401 em sequência
   - validação de jobDescription
4. Gerar documento curto `docs/diagnostico_funil_mvp.md` com:
   - mapa de fluxo atual
   - lacunas
   - quick wins
   - riscos

Critérios de aceite:
- Documento de diagnóstico criado.
- Fluxo ponta a ponta mapeado com arquivos/rotas.
- Lacunas de instrumentação listadas.
```

## Etapa 1 — Funil crítico: pós-geração e download
Meta: aumentar conversão de preview para download.

Prompt para agente:
```text
Você é um agente de código frontend no projeto Applin.

Objetivo:
Corrigir fricção no pós-geração e tornar o download impossível de passar despercebido.

Tarefas:
1. Na tela de preview, destacar CTA principal:
   - "Baixar currículo em PDF"
2. Exibir bloco curto pós-geração:
   - compare com currículo anterior
   - revise dados
   - personalize se quiser
   - use para candidatura real
3. Manter CTA visível no desktop e mobile (topo fixo ou barra de ação).
4. Adicionar eventos:
   - botao_download_visualizado
   - clicou_baixar_pdf
   - download_url_gerada
   - download_concluido
   - download_falhou
5. Revisar e corrigir fluxo de download quando houver falhas de URL, permissões ou estado inválido.

Critérios de aceite:
- CTA de download visível sem scroll longo.
- Download funciona no fluxo principal.
- Eventos permitem medir queda por etapa.
```

## Etapa 2 — Consumo de crédito e validação de inputs
Meta: reduzir frustração e erros evitáveis antes da geração.

Prompt para agente:
```text
Você é um agente de código full-stack no projeto Applin.

Objetivo:
Adicionar confirmação de consumo de crédito e reforçar validações de entrada (currículo e vaga).

Tarefas:
1. Antes de gerar, mostrar modal de confirmação de consumo de 1 crédito.
2. Tratar caso de crédito gratuito com copy específica.
3. Validar input de currículo:
   - arquivo vazio
   - PDF sem texto extraível
   - conteúdo muito curto
4. Ajustar limite de `jobDescription` (8k ou 10k) com frontend e API consistentes.
5. Adicionar contador de caracteres no frontend.
6. Normalizar texto da vaga antes de envio (espaços/quebras repetidas).
7. Mensagens de erro acionáveis, sem texto técnico para usuário final.
8. Eventos:
   - job_description_colada
   - job_description_excedeu_limite
   - job_description_normalizada

Critérios de aceite:
- Usuário confirma consumo antes de gerar.
- Erros de limite e input caem.
- Front e API usam regra de tamanho compatível.
```

## Etapa 3 — Resiliência de parsing de PDF na API
Meta: evitar falha silenciosa e garantir não consumo de crédito em erro de arquivo.

Prompt para agente:
```text
Você é um agente de código backend (API) no projeto Applin.

Objetivo:
Fortalecer parsing de PDF com tratamento explícito de erro e experiência clara para o usuário.

Tarefas:
1. Localizar pipeline de extração de texto do currículo em PDF.
2. Capturar erros de parsing (incluindo "bad XRef entry") com classificação.
3. Garantir que falha de parsing não consuma crédito permanentemente.
4. Retornar erro padronizado para frontend com mensagem:
   "Não consegui ler este PDF. Exporte novamente em PDF, envie outro formato compatível ou cole o texto manualmente. Seu crédito não foi consumido."
5. Registrar evento estruturado:
   - arquivo_curriculo_parse_falhou
6. Criar testes para:
   - PDF válido
   - PDF inválido/corrompido
   - erro com estorno/não consumo de crédito

Critérios de aceite:
- Parsing falho não quebra o fluxo global.
- Crédito não é perdido em erro de arquivo.
- Logs permitem medir frequência por tipo de falha.
```

## Etapa 4 — Pagamentos, créditos e polling saudável
Meta: reduzir ruído de autenticação e melhorar sincronização pós-checkout.

Prompt para agente:
```text
Você é um agente de código full-stack no projeto Applin.

Objetivo:
Corrigir polling agressivo, tratar 401 corretamente e melhorar atualização de créditos após checkout.

Tarefas:
1. Localizar todos os pollings/retries para endpoints protegidos.
2. Regra global: ao receber 401, parar polling protegido imediatamente.
3. Só retomar polling após autenticação válida.
4. Implementar backoff progressivo:
   - imediato, 5s, 10s, 20s, 30s, 60s
5. Evitar timers duplicados e garantir cleanup em troca de rota/unmount.
6. No retorno do checkout, mostrar estado:
   - "Estamos processando seu pagamento..."
7. Criar botão manual "Atualizar créditos".
8. Polling de créditos no pós-checkout deve ter timeout e encerrar.
9. Eventos:
   - checkout_retorno_detectado
   - pagamento_processando_exibido
   - polling_creditos_iniciado
   - polling_creditos_atualizado
   - polling_creditos_timeout

Critérios de aceite:
- Não existe polling infinito a cada 5s.
- 401 interrompe chamadas recorrentes.
- Créditos atualizam automaticamente no pós-checkout com fallback manual.
```

## Etapa 5 — Webhook Mercado Pago resiliente
Meta: não perder crédito válido por atraso de disponibilidade do pagamento.

Prompt para agente:
```text
Você é um agente de código backend (NestJS) no projeto Applin.

Objetivo:
Tornar o webhook do Mercado Pago resiliente quando ocorrer "Payment not found" temporário.

Tarefas:
1. Localizar handler do webhook e busca de pagamento.
2. Para erro "Payment not found", aplicar retry progressivo:
   - 10s, 30s, 60s
3. Garantir idempotência para não creditar duas vezes.
4. Registrar logs estruturados:
   - webhook_pagamento_recebido
   - webhook_pagamento_fetch_falhou
   - webhook_pagamento_retry_agendado
   - webhook_pagamento_processado
   - webhook_pagamento_falhou
   - credito_aplicado
5. Cobrir com testes:
   - fluxo normal
   - atraso temporário
   - pagamento inexistente final
   - duplicidade de notificação

Critérios de aceite:
- Payment not found temporário não causa perda de venda.
- Crédito nunca é duplicado.
- Resultado final sempre fica auditável em log.
```

## Etapa 6 — UX estrutural: área única de Currículos + Conta
Meta: reduzir fragmentação e facilitar recorrência de uso.

Prompt para agente:
```text
Você é um agente de código frontend no projeto Applin.

Objetivo:
Reorganizar a navegação para duas áreas principais: Currículos e Conta/Configurações.

Tarefas:
1. Fundir jornada de gerar com "Meus Currículos".
2. Criar botão "Criar novo currículo" com modal de geração.
3. Atualizar lista após gerar e destacar currículo novo.
4. Em cada currículo, garantir ações visíveis:
   - visualizar
   - editar
   - baixar PDF
   - gerar nova versão (se existir)
5. Mover histórico de pagamentos para Conta/Configurações.
6. Criar modal de compra de créditos acessível por:
   - topo (indicador de créditos)
   - conta
   - fluxo sem crédito
7. Navegação mínima e clara, sem áreas redundantes.

Critérios de aceite:
- Fluxo principal acontece sem trocar múltiplas páginas.
- Usuário encontra currículos e download com facilidade.
- Compra e histórico financeiro ficam em Conta.
```

## Etapa 7 — Landing page, FAQ e ajuda contextual
Meta: melhorar conversão de tráfego frio e reduzir dúvidas antes e durante uso.

Prompt para agente:
```text
Você é um agente de código frontend no projeto Applin.

Objetivo:
Reativar/refatorar landing page com foco em conversão e adicionar ajuda contextual no app.

Tarefas:
1. Localizar e reaproveitar código antigo útil de landing/copy/FAQ.
2. Montar landing com:
   - hero
   - CTA "Gerar currículo grátis"
   - como funciona
   - benefícios
   - confiança
   - FAQ
   - CTA final
3. Remover código morto obsoleto relacionado à landing antiga.
4. Adicionar FAQ público com perguntas de ATS, IA, edição, PDF, créditos.
5. Dentro do app, criar botão "?" com modal de ajuda contextual.
6. Garantir responsividade mobile.

Critérios de aceite:
- Landing clara e publicada.
- CTA principal funcionando.
- FAQ público e ajuda contextual ativos.
- Código morto removido.
```

## Etapa 8 — Estrutura técnica e deploy API (GHCR + VPS)
Meta: padronizar operação e reduzir deploy manual.

Prompt para agente:
```text
Você é um agente de código DevOps/full-stack no projeto Applin.

Objetivo:
Organizar estrutura técnica e automatizar CI/CD da API com Docker + GHCR + deploy via SSH na VPS.

Tarefas:
1. Organizar estrutura do repositório para separar claramente apps, infra e docs.
2. Garantir que deploy web continue pela Vercel.
3. Criar pipeline da API acionado por mudanças em `apps/api/**`.
4. Pipeline deve executar lint/test/build (quando existirem scripts).
5. Buildar imagem Docker da API e publicar no GHCR.
6. Via SSH na VPS:
   - docker compose pull
   - docker compose up -d
7. Documentar secrets obrigatórios no README.
8. Garantir que push em `apps/web/**` não acione deploy da API.

Critérios de aceite:
- Pipeline da API só roda quando deve.
- Imagem da API publicada no GHCR.
- VPS atualiza por pull + up -d sem build manual local.
- Documentação de operação atualizada.
```

## Etapa 9 — Instrumentação e validação de mercado
Meta: fechar o ciclo com dados reais de usuário com dor real.

Prompt para agente:
```text
Você é um agente de código/product analytics no projeto Applin.

Objetivo:
Consolidar instrumentação do funil e preparar a próxima rodada de validação com métricas acionáveis.

Tarefas:
1. Auditar todos os eventos implementados nas etapas anteriores.
2. Garantir nomenclatura consistente e payload mínimo por evento.
3. Criar painel/documento com métricas:
   - geração -> preview -> download
   - tentativa de checkout -> crédito aplicado
   - falhas de input e parsing
4. Definir baseline e meta da rodada:
   - taxa de download por geração
   - taxa de erro de geração
   - tempo de atualização de créditos pós-checkout
5. Criar checklist de teste manual ponta a ponta para antes da nova rodada.

Critérios de aceite:
- Funil medido de ponta a ponta.
- Métricas comparáveis entre semanas.
- Time consegue decidir com base em dados e não só feedback subjetivo.
```

## Ordem recomendada de execução
1. Etapa 0
2. Etapa 1
3. Etapa 2
4. Etapa 3
5. Etapa 4
6. Etapa 5
7. Etapa 6
8. Etapa 7
9. Etapa 8
10. Etapa 9

## Definição de pronto do ciclo
1. Usuário gera e encontra download sem fricção.
2. Erros de input têm mensagens acionáveis e não queimam crédito.
3. Pós-checkout atualiza créditos com previsibilidade.
4. Webhook é resiliente a atraso do provedor.
5. Funil instrumentado permite decisão de produto para próxima rodada.

---

## Atualizacao de status consolidado (2026-05-07)

### Feito
- Etapas 0 a 6 executadas para estabilizar funil, UX e observabilidade.
- Etapa 9 concluida com consolidacao de metricas e checklist operacional.

### Pendente residual
- Etapa 7 (landing/FAQ/ajuda) segue como melhoria incremental de aquisicao.
- Dashboard automatico semanal do funil ainda nao foi formalizado.

### Descartado (por decisao)
- Etapa 8 (Docker/GHCR/VPS) removida do escopo desta rodada.
- Decisao: manter foco em CI, qualidade de produto e validacao de fluxo.
