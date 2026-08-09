# V2-012 — Recuperação de gerações públicas interrompidas

## Persistência

Os atributos opcionais `generationQueuedAt`, `generationProcessingStartedAt`,
`generationAttempt`, `generationLockId`, `generationLockUntil` e
`nextGenerationRetryAt` são gravados na mesma tabela de currículos. A tabela
DynamoDB é schemaless: não há migração estrutural; registros legados continuam
válidos e passam a ser considerados apenas quando têm os novos timestamps.

## Recuperação

`PublicResumeRecoveryService` executa uma rotina periódica de 60 segundos e
chama `ResumesService.recoverAbandonedPublicDrafts`. O método faz um Scan
limitado aos estados `QUEUED` e `PROCESSING`, verifica o timeout persistido e
usa `UpdateCommand` com condição de estado, expiração do lock, timestamp e
limite de tentativas. Assim, múltiplas instâncias podem competir com segurança:
somente uma atualização compare-and-set vence.

O timeout é configurado por `PUBLIC_RESUME_RECOVERY_TIMEOUT_MS` (padrão de 15
minutos) e o limite por `PUBLIC_RESUME_MAX_ATTEMPTS` (padrão 3). O recuperador
aplica backoff exponencial entre retomadas. Ao atingir o limite, marca o item
como `FAILED` e `GENERATION_FAILED`. `COMPLETED` nunca é candidato.

Durante o processamento, o worker renova o lock persistido. A conclusão e a
falha também exigem o mesmo `generationLockId`; um worker antigo não pode
sobrescrever o resultado depois que outro recuperador ganhou o lock. Nenhum
token, segredo, payload integral, PDF, e-mail ou evento analítico é emitido
pela rotina de recuperação.

O retry explícito continua sendo o finalize gratuito com uma nova
`Idempotency-Key`, conforme V2-002. O endpoint legado e billing, checkout e
webhooks não participam da recuperação.
