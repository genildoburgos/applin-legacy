# Plano Simples e Pratico: Controle de Requests (Futuro)

## Objetivo
Implementar um controle leve de requests na API para melhorar estabilidade, previsibilidade e operacao em producao, sem aumentar complexidade do MVP.

## Escopo (fase inicial)
- Limitar abusos por IP e por usuario autenticado.
- Monitorar volume, erros e latencia por rota critica.
- Criar regras simples de bloqueio temporario quando houver excesso.
- Manter correlacao por `requestId` em todos os eventos.

## Fora de escopo agora
- Solucao enterprise de rate limiting distribuido multi-regiao.
- Antifraude avancado com score comportamental.
- Persistencia detalhada de payload de todas as requests.

## Resultado esperado
- Menos risco de sobrecarga da API.
- Melhor visibilidade de uso por rota.
- Resposta previsivel quando limite for excedido.

---

## Estrategia incremental

## Etapa 1 - Basico funcional (baixo esforco)
- Revisar configuracao atual do `ThrottlerGuard`.
- Definir limites por ambiente:
  - desenvolvimento: permissivo
  - producao: conservador
- Padronizar resposta de limite excedido com `errorCode` consistente (ex.: `TOO_MANY_REQUESTS`).
- Garantir log estruturado para eventos de bloqueio com:
  - `requestId`
  - `route`
  - `method`
  - `statusCode`

## Etapa 2 - Controle por rota critica
- Identificar rotas mais sensiveis (auth, upload, geracao de PDF).
- Aplicar limites especificos por rota quando necessario.
- Ajustar janelas e limites com base em logs reais.

## Etapa 3 - Controle por identidade (usuario/IP)
- Priorizar controle por usuario autenticado quando houver `userId`.
- Fallback para IP em rotas publicas.
- Evitar bloquear usuarios legitimos com politicas muito agressivas.

## Etapa 4 - Operacao e melhoria continua
- Definir revisao semanal de:
  - taxa de `429`
  - top rotas bloqueadas
  - impacto em latencia
- Ajustar limites sem quebrar experiencia do usuario.

---

## Dados minimos para observabilidade
Registrar apenas metadados operacionais:
- `timestamp`
- `requestId`
- `method`
- `route`
- `statusCode`
- `durationMs`
- `errorCode`
- `userId` (quando existir)

Nao registrar dados sensiveis por padrao:
- senha
- token
- payload completo com PII

---

## Criterios de aceite (MVP)
- API retorna `429` de forma consistente ao exceder limite.
- Resposta de erro segue contrato padrao da API.
- Todos os eventos de bloqueio possuem `requestId`.
- Time consegue investigar incidente usando apenas logs.

---

## Riscos e mitigacoes
- Risco: limite muito baixo bloquear uso legitimo.
  - Mitigacao: iniciar com limite moderado e ajustar por telemetria.
- Risco: falta de contexto para debug.
  - Mitigacao: logar sempre `requestId`, rota, status e duracao.
- Risco: aumento de ruido operacional.
  - Mitigacao: revisar semanalmente e simplificar regras.

---

## Checklist de implementacao futura
- [ ] Revisar e documentar limites atuais do throttling.
- [ ] Definir tabela de limites por ambiente e rota critica.
- [ ] Padronizar resposta `429` com `errorCode`.
- [ ] Garantir logging estruturado para bloqueios.
- [ ] Validar em ambiente de homologacao com teste de carga leve.
- [ ] Publicar runbook curto para incidente de excesso de requests.
