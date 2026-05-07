# Plano de Execucao Pendente v2 - Applin

Data de referencia: 2026-05-07
Escopo: consolidacao final da trilha de refatoracao do funil MVP

## Status geral da trilha

| Bloco | Status | Observacao |
|---|---|---|
| Etapa 1 - Observabilidade base | Feito | Eventos e logs estruturados para fluxo de checkout/creditos |
| Etapa 2 - Reorganizacao UX (Curriculos + Conta) | Feito | Fluxo principal centralizado em Curriculos |
| Etapa 3 - Checkout e creditos (UX + eventos) | Feito | Estado de processamento, polling controlado e eventos operacionais |
| Etapa 4 - Hardening de validacoes e parsing | Feito | Regra de entrada consolidada e erro de parsing com UX acionavel |
| Etapa 5 - CI (sem Docker/VPS) | Feito | Gates de qualidade por app via GitHub Actions |
| Etapa 6 - Consolidacao final (metricas + QA + docs) | Feito | Taxonomia final + checklist E2E em documento unico |

## Feito

- Taxonomia oficial de eventos definida com payload minimo.
- Funil oficial padronizado para analise semanal.
- Checklist manual E2E unico com 4 cenarios:
  - happy path
  - erro de entrada/arquivo
  - sessao expirada
  - pagamento pendente
- README atualizado com visao atual do fluxo e CI.

Referencia operacional:
- `docs/metricas_checklist_fluxo.md`

## Pendente residual

- Automatizar extracao semanal dos indicadores do funil em rotina fixa (job/consulta padrao).
- Criar painel visual unico (dashboard) consumindo a mesma taxonomia `v1`.
- Definir SLO formal para latencia de atualizacao de credito apos checkout.

## Descartado (por decisao)

- Publicacao de imagem Docker da API no GHCR como obrigatoriedade desta trilha.
- Deploy automatizado em VPS via Docker Compose nesta rodada.

Motivo:
- Prioridade desta fase foi validar produto e qualidade de fluxo com CI e observabilidade, sem ampliar escopo de infraestrutura.

## Definition of done da trilha

1. Time valida release pelo checklist unico de `docs/metricas_checklist_fluxo.md`.
2. Funil usa sempre os 7 eventos canonicos definidos.
3. Relatorio semanal fica comparavel por `week_start`.
