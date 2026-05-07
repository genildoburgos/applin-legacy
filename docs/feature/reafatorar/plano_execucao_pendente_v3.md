# Plano de Execucao Pendente v3 - Applin

Data de referencia: 2026-05-07
Escopo: fechamento das lacunas reais apos revisao de codigo + docs

## 1) Resultado da revisao

## 1.1 O que esta implementado

- Landing page ativa com FAQ publica no front.
- Ajuda contextual no app (botao "Ajuda" + modal).
- CI por app (API e Front) ativo no GitHub Actions.
- Playbook operacional semanal documentado:
  - `docs/metricas_checklist_fluxo.md`
  - `docs/feature/playbook_admin_metrica_operacional.md`

## 1.2 O que ainda falta (real)

1. Taxonomia canonica de 7 eventos nao esta consistente no codigo:
   - docs definem: `geracao_iniciada`, `geracao_concluida`, `review_visualizado`, `download_clicado`, `download_concluido`, `checkout_iniciado`, `credito_atualizado`
   - front ainda emite nomes diferentes em pontos criticos (ex.: `checkout_started`, `clicou_baixar_pdf`)
2. Contrato minimo da taxonomia ainda nao esta completo nos eventos emitidos:
   - faltam campos padrao no payload (`event_version`, `week_start`, `occurred_at`, `session_id`, `source`)
3. Extracao semanal automatizada do funil ainda nao existe (ritual atual e manual, apesar do playbook pronto).
4. Painel visual unico do funil ainda nao existe (dashboard de produto/operacao separado do dashboard de usuario).
5. SLO formal de latencia `checkout_iniciado -> credito_atualizado` ainda nao foi definido com meta numerica + janela + erro permitido.

## 1.3 Divergencias de documentacao para corrigir

- `plano_execucao_pendente_v2.md` marca Etapa 6 como "Feito" e traz apenas 3 pendencias residuais.
- `plano_execucao_mao_na_massa_mvp_applin.md` e `planejamento_validacao_mvp_applin_com_deploy_ghcr.md` ainda listam Etapa 7 como pendente.
- Estado real atual: Etapa 7 base esta entregue; faltam refinamentos e, principalmente, padronizacao de instrumentacao + operacao automatizada.

## 2) Plano de aplicacao (priorizado)

## Fase A - Alinhar medicao (P0)

Objetivo: tornar o funil medivel e comparavel sem ambiguidade.

Entregas:
1. Criar camada unica de evento no front (`trackProductEvent`) com contrato obrigatorio:
   - `event`, `event_version='v1'`, `occurred_at`, `week_start`, `session_id`, `user_id`, `request_id`, `source`
2. Migrar emissao dos eventos do funil para os 7 nomes canonicos.
3. Mapear pontos de disparo obrigatorios:
   - `geracao_iniciada`: confirmacao de inicio antes da chamada de geracao
   - `geracao_concluida`: retorno valido de geracao
   - `review_visualizado`: entrada na tela de review com resume valido
   - `download_clicado`: clique no CTA principal de download
   - `download_concluido`: sucesso de disparo/confirmacao de download
   - `checkout_iniciado`: inicio do checkout no paywall
   - `credito_atualizado`: confirmacao de saldo atualizado apos retorno/polling
4. Atualizar testes de analytics para validar contrato minimo.
5. Documentar tabela de mapeamento "evento antigo -> evento canonico".

Criterio de aceite:
- Todos os 7 eventos aparecem em logs com contrato minimo completo.
- Nenhum nome legado usado nos pontos oficiais do funil.

## Fase B - Automatizar operacao semanal (P1)

Objetivo: reduzir trabalho manual e padronizar execucao semanal.

Entregas:
1. Criar artefatos versionados de consulta em `docs/tools/metrics/`:
   - `funil_volume.sql`
   - `funil_taxas.sql`
   - `funil_latencia.sql`
   - `funil_integridade.sql`
2. Criar template de relatorio semanal (`docs/tools/metrics/weekly_report_template.md`).
3. Criar rotina automatizada (script) para gerar snapshot semanal:
   - entrada: `week_start`, ambiente
   - saida: `docs/reports/funil/<week_start>.md` (ou `.json`)
4. Opcional recomendado: workflow agendado (`schedule`) para executar toda segunda-feira e publicar artifact.

Criterio de aceite:
- Relatorio semanal gerado por comando unico, com mesmos KPIs toda semana.

## Fase C - Painel visual unico (P1)

Objetivo: leitura rapida de saude do funil e incidentes.

Entregas:
1. Definir uma fonte unica para o painel (mesmo recorte `event_version=v1` + `week_start`).
2. Publicar dashboard com:
   - volumes por etapa
   - taxas oficiais
   - p50 de geracao e p50 de credito
   - alertas de sessao (`401`) e billing critico
3. Definir dono operacional do painel (quem atualiza e quem valida).

Criterio de aceite:
- Dashboard reproduz os mesmos numeros do relatorio semanal automatizado.

## Fase D - SLO formal de credito pos-checkout (P1)

Objetivo: transformar latencia de credito em compromisso operacional.

Entregas:
1. Definir SLI:
   - tempo entre `checkout_iniciado` e `credito_atualizado`
2. Definir SLO inicial (exemplo para aprovacao do time):
   - p95 <= 180s por semana
   - erro orcamentario mensal: 5%
3. Definir politica de incidente e acao quando violar SLO.
4. Registrar em documento oficial (`docs/slo_credito_checkout.md`).

Criterio de aceite:
- SLO aprovado, versionado e monitorado no ritual semanal.

## 3) Sequencia recomendada

1. Fase A (instrumentacao canonica)
2. Fase B (automacao semanal)
3. Fase D (SLO formal)
4. Fase C (dashboard visual unico)

Motivo:
- Sem Fase A, metricas nao sao confiaveis.
- Sem Fase B, processo nao escala.
- SLO depende de dados estaveis (A+B).
- Dashboard visual deve consumir a base ja estabilizada.

## 4) Estimativa de execucao (pragmatica)

- Fase A: 2 a 4 dias uteis
- Fase B: 1 a 3 dias uteis
- Fase D: 0.5 a 1 dia util
- Fase C: 1 a 3 dias uteis

Total: 4.5 a 11 dias uteis (conforme disponibilidade e ferramenta de dashboard)

## 5) Definition of Done desta consolidacao

1. Funil oficial usa apenas os 7 eventos canonicos com contrato minimo completo.
2. Relatorio semanal e gerado automaticamente por `week_start`.
3. SLO de credito pos-checkout esta formalizado e em acompanhamento.
4. Painel visual unico mostra os mesmos numeros do relatorio semanal.
5. Documentacao de status da trilha esta consistente (sem divergencia entre planos).
