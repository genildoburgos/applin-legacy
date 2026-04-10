# Plano de Implementacao: Controle de Creditos (Users + Resumes)

## Objetivo
Implementar controle de creditos no backend NestJS para garantir que:
- cada geracao de resumo consuma `1` credito;
- novos usuarios iniciem com `1` credito bonus;
- o consumo seja seguro, atomico e resistente a abuso;
- falhas da IA/persistencia nao causem perda indevida de credito.

## Escopo
Arquivos e fluxos-alvo:
- `api/src/core/users/users.service.ts`
- `api/src/core/users/dto/create-user.dto.ts` (ajuste de contrato, se necessario)
- `api/src/core/resumes/resumes.service.ts`
- (apoio de autenticacao) fluxo Google/Local que ja chama `UsersService`.

## Fora de escopo
- Pagamentos, assinaturas, recarga de creditos e cobranca.
- Painel financeiro.
- Regras promocionais complexas.

---

## Estrategia tecnica (resumo)
1. Incluir `credits` no registro do usuario no DynamoDB (numero inteiro).
2. Definir saldo inicial `credits = 1` na criacao de usuario local e Google.
3. Antes de chamar Gemini, executar decremento atomico condicional (`credits > 0`).
4. Se IA ou persistencia do resume falhar, executar estorno (`+1`) de forma segura.
5. Padronizar erros de saldo insuficiente e tentativas invalidas.

---

## Plano de alteracao por modulo

## 1) Users
### Arquivo principal
- `api/src/core/users/users.service.ts`

### Alteracoes
- Ajustar payload persistido em `createUser` para incluir `credits: 1`.
- Ajustar `createOrUpdateGoogleUser`:
  - para novo usuario: `credits: 1`;
  - para usuario existente: manter saldo atual (nao resetar para 1).
- Criar metodos dedicados no service:
  - `consumeCreditAtomic(userId)`
  - `refundCredit(userId)`

### Regras de seguranca no Users
- Nunca aceitar `credits` vindo de request body para criacao de conta.
- Ignorar/sanitizar qualquer campo `credits` recebido externamente.
- Permitir alteracao de `credits` somente por caminho interno de negocio (service), nao por DTO publico.

---

## 2) Resumes
### Arquivo principal
- `api/src/core/resumes/resumes.service.ts`

### Alteracoes
- No inicio de `createAtsResume`, obter `userId` autenticado do contexto/JWT.
- Chamar `usersService.consumeCreditAtomic(userId)` antes da chamada ao Gemini.
- Encapsular chamada de IA e persistencia em bloco de compensacao:
  - se falhar em qualquer ponto apos consumo, chamar `usersService.refundCredit(userId)`.

### Regras de negocio no Resumes
- Sem credito: bloquear processamento imediatamente (sem chamar IA).
- Com credito: consumir 1 e seguir fluxo.
- Falha da IA/persistencia: estornar 1.

---

## Atomicidade e consistencia no DynamoDB

## Consumo atomico (obrigatorio)
Usar `UpdateItem`/`UpdateCommand` com condicao:
- `ConditionExpression`: `credits > :zero`
- `UpdateExpression`: `SET credits = credits - :one`

Resultado:
- evita saldo negativo;
- evita race condition quando houver requisicoes simultaneas;
- garante que duas chamadas concorrentes nao consumam o mesmo credito.

## Estorno (compensacao)
- Em falha apos consumo, executar incremento `+1`.
- Logar `requestId`, `userId`, etapa da falha e status do estorno.
- Se estorno falhar, registrar erro critico para tratamento operacional (alerta/retry).

---

## Cuidados de seguranca (anti-exploracao)

## 1) Nao confiar no cliente
- O cliente nunca define saldo.
- Qualquer campo `credits`, `role`, `plan` ou similar vindo de payload deve ser ignorado/validado estritamente.
- Extrair `userId` apenas do token autenticado (`request.user.sub`), nunca do body/query para operacoes de consumo.

## 2) Endpoints sem superfice de abuso
- Nao criar endpoint publico para "ajustar creditos".
- Se houver endpoint administrativo futuro, proteger por RBAC forte + auditoria.
- Bloquear mass assignment em DTOs (whitelist + forbidNonWhitelisted quando aplicavel).

## 3) Protecao contra replay e spam
- Aplicar rate limiting em rotas de geracao de resume.
- Opcional: idempotency key para evitar dupla cobranca em retries do cliente.
- Registrar tentativas repetidas e padrao anomalo de uso.

## 4) Auditoria e rastreabilidade
- Log estruturado por evento:
  - `CREDIT_CONSUMED`
  - `CREDIT_REFUNDED`
  - `CREDIT_DENIED_NO_BALANCE`
- Sempre incluir `requestId`, `userId`, `resumeId` (quando existir), timestamp.
- Nao logar dados sensiveis de curriculo nem tokens.

## 5) Integridade do saldo
- Garantir piso de `credits >= 0` por condicao no DynamoDB.
- Evitar operacoes "read-modify-write" sem condicao atomica.
- Manter regra de saldo exclusivamente no backend.

---

## Erros e contratos esperados
- Sem saldo: resposta padrao de negocio (ex.: `403`/`409`) com codigo consistente (`INSUFFICIENT_CREDITS`).
- Falha IA: erro operacional; credito deve ser estornado.
- Falha no estorno: retornar erro, mas com alerta e trilha para reconciliacao.

---

## Criterios de aceite
- [ ] Novo usuario local inicia com `credits = 1`.
- [ ] Novo usuario Google inicia com `credits = 1` (sem resetar existentes).
- [ ] Geracao de resume sem saldo nao chama Gemini.
- [ ] Geracao com saldo consome exatamente `1` credito.
- [ ] Falha apos consumo realiza estorno de `1` credito.
- [ ] Nao existe caminho de payload para usuario forcar aumento de creditos.
- [ ] Logs de auditoria permitem rastrear consumo/estorno por `requestId`.

---

## Riscos e mitigacoes
- Risco: concorrencia causar dupla cobranca.
  - Mitigacao: update condicional atomico no DynamoDB.
- Risco: usuario manipular payload para ganhar credito.
  - Mitigacao: nao expor `credits` em DTO publico e ignorar campos sensiveis do cliente.
- Risco: falha entre consumo e persistencia final.
  - Mitigacao: compensacao imediata (estorno) + logging + monitoramento.

---

## Checklist de implementacao (execucao)
- [ ] Atualizar persistencia de usuario para armazenar `credits`.
- [ ] Ajustar criacao local e Google com bonus inicial.
- [ ] Implementar `consumeCreditAtomic` e `refundCredit` no `UsersService`.
- [ ] Integrar consumo/estorno em `ResumesService.createAtsResume`.
- [ ] Padronizar erros de saldo insuficiente.
- [ ] Validar logs e rastreabilidade de eventos de credito.
- [ ] Criar testes de concorrencia e falha de IA/persistencia (proxima etapa).
