# Metricas e Checklist E2E do Fluxo

Data de referencia: 2026-05-07
Escopo: nova arquitetura do funil `geracao -> review -> download -> checkout -> credito`

## 1. Taxonomia final de eventos

## 1.1 Contrato minimo obrigatorio (todos os eventos)

| Campo | Tipo | Regra |
|---|---|---|
| `event` | string | Nome canonico do evento |
| `event_version` | string | Versao do contrato (ex.: `v1`) |
| `occurred_at` | string (ISO-8601) | Timestamp UTC do disparo |
| `week_start` | string (`YYYY-MM-DD`) | Segunda-feira da semana de analise |
| `session_id` | string | Identificador da sessao no front |
| `user_id` | string \| null | ID do usuario autenticado |
| `request_id` | string \| null | ID de correlacao backend, quando existir |
| `source` | string | Tela ou modulo que disparou |

Observacoes:
- Nao renomear eventos sem manter compatibilidade por versao.
- `week_start` e obrigatorio para comparacao semanal sem ambiguidade.
- IDs tecnicos podem ser anonimizados antes de exportacao analitica.

## 1.2 Eventos oficiais do funil

| Ordem | Evento canonico | Quando dispara | Payload adicional minimo |
|---|---|---|---|
| 1 | `geracao_iniciada` | Usuario confirma inicio da geracao | `resume_origin` (`file|text|candidate`), `job_description_size`, `credits_before` |
| 2 | `geracao_concluida` | API retorna geracao valida | `resume_id`, `duration_ms`, `credits_after` |
| 3 | `review_visualizado` | Tela de review abre com curriculo valido | `resume_id`, `template_id` |
| 4 | `download_clicado` | Usuario clica no CTA principal de download | `resume_id`, `download_format` (`pdf`) |
| 5 | `download_concluido` | Download concluido com URL assinada valida | `resume_id`, `file_size_kb`, `download_latency_ms` |
| 6 | `checkout_iniciado` | Usuario inicia compra de creditos | `checkout_id`, `credits_before`, `package_id` |
| 7 | `credito_atualizado` | Saldo de creditos atualizado apos pagamento | `checkout_id`, `credits_before`, `credits_after`, `update_latency_ms` |

## 1.3 Eventos operacionais de apoio (nao contam no funil oficial)

- `geracao_falhou`
- `download_falhou`
- `sessao_expirada_detectada`
- `polling_creditos_iniciado`
- `polling_creditos_backoff_aplicado`
- `polling_creditos_timeout`
- `pagamento_processando_exibido`

Uso:
- diagnostico de incidente
- leitura de friccao fora do funil principal
- suporte ao checklist E2E

## 2. Funil oficial e metricas semanais

## 2.1 Ordem oficial

`geracao_iniciada -> geracao_concluida -> review_visualizado -> download_clicado -> download_concluido -> checkout_iniciado -> credito_atualizado`

## 2.2 Regras para comparabilidade por semana

1. Janela semanal fixa por `week_start` (segunda a domingo).
2. Sempre usar `event_version = v1` no recorte principal.
3. Unidade de contagem do funil: `session_id` unico por semana.
4. Quando houver duplicidade no mesmo passo, considerar o primeiro evento valido por `session_id`.
5. Publicar sempre as mesmas taxas:
   - `taxa_geracao = geracao_concluida / geracao_iniciada`
   - `taxa_review = review_visualizado / geracao_concluida`
   - `taxa_clique_download = download_clicado / review_visualizado`
   - `taxa_download = download_concluido / download_clicado`
   - `taxa_checkout = checkout_iniciado / download_concluido`
   - `taxa_credito = credito_atualizado / checkout_iniciado`

## 2.3 Linha de base operacional

Publicar semanalmente:
- volume absoluto por etapa
- taxas acima
- tempo mediano de `geracao_iniciada -> geracao_concluida`
- tempo mediano de `checkout_iniciado -> credito_atualizado`

## 3. Checklist manual E2E unico

Pre-condicoes:
- ambiente com front + api ativos
- usuario teste com 1 credito disponivel
- acesso aos logs/eventos

Evidencias obrigatorias por cenario:
- print da UI
- IDs (`session_id`, `user_id`, `resume_id` quando houver)
- lista dos eventos observados

## 3.1 Cenario A - Happy path (gerar, revisar, baixar)

1. Entrar autenticado.
2. Iniciar geracao com vaga valida.
3. Confirmar conclusao e abertura do review.
4. Clicar em baixar PDF e concluir download.
5. Validar eventos, nesta ordem:
   - `geracao_iniciada`
   - `geracao_concluida`
   - `review_visualizado`
   - `download_clicado`
   - `download_concluido`

Resultado esperado:
- PDF baixado sem erro.
- Sem consumo indevido extra de credito.

## 3.2 Cenario B - Erro de entrada/arquivo

1. Repetir fluxo com arquivo invalido ou vaga invalida.
2. Validar mensagem acionavel para o usuario.
3. Validar evento de erro (`geracao_falhou` ou equivalente).
4. Confirmar que credito nao foi perdido indevidamente.

Resultado esperado:
- UX explica como corrigir.
- Sem quebra do fluxo global.

## 3.3 Cenario C - Sessao expirada

1. Forcar expiracao de sessao (token invalido/expirado).
2. Entrar em tela com polling protegido.
3. Validar interrupcao do polling apos `401`.
4. Confirmar evento `sessao_expirada_detectada` (ou evento equivalente do auth).

Resultado esperado:
- Nao ha polling infinito apos sessao invalida.
- Usuario recebe estado coerente de reautenticacao.

## 3.4 Cenario D - Pagamento pendente

1. Iniciar checkout e retornar com pagamento ainda pendente.
2. Validar estado "processando pagamento".
3. Validar polling com backoff e opcao manual de atualizar creditos.
4. Concluir quando credito atualizar ou quando timeout controlado ocorrer.
5. Validar eventos:
   - `checkout_iniciado`
   - `pagamento_processando_exibido`
   - `polling_creditos_iniciado`
   - (`polling_creditos_backoff_aplicado`, se houver)
   - `credito_atualizado` ou `polling_creditos_timeout`

Resultado esperado:
- Usuario entende o estado do pagamento.
- Polling nao fica indefinido.

## 4. Ritual de release

1. Executar os 4 cenarios acima antes de cada release.
2. Preencher um unico registro semanal com:
   - data
   - versao
   - aprovador
   - resultados por cenario
   - links de evidencia
3. Publicar o resumo de funil semanal com as mesmas formulas da secao 2.2.

Definicao de pronto para release:
- Checklist E2E sem bloqueador aberto.
- Eventos do funil oficial coletados e comparaveis com a semana anterior.
- Sem regressao conhecida de credito, download ou sessao.

## 5. Playbook admin semanal (operacional)

Este documento define o contrato de eventos e o checklist E2E.
A operacao semanal oficial (consultas padrao, tabela fixa de KPIs, matriz de incidentes e criterio de acionamento) esta em:

- [Playbook Admin Semanal de Metricas (Operacional)](feature/playbook_admin_metrica_operacional.md)

Regra de governanca:
- fonte oficial inicial: logs estruturados da API
- recorte oficial do funil: `event_version = v1` + `week_start`
- sem criar endpoint novo nesta fase
