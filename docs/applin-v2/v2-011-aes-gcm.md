# V2-011 — Proteção do `publicEditToken`

- **Chave:** `PUBLIC_RESUME_TOKEN_ENCRYPTION_KEY`; em compatibilidade operacional,
  o serviço usa `JWT_SECRET` somente como fallback interno. O valor nunca é
  registrado ou incluído em respostas.
- **Cifra:** AES-256-GCM com nonce aleatório de 12 bytes por token.
- **Formato:** `v1.<nonce>.<tag>.<ciphertext>` em base64url. A implementação
  atual aceita o formato sem prefixo para ler registros criados pela V2-010;
  novos registros devem migrar para o prefixo `v1` em uma tarefa de migração.
- **Rotação:** configurar uma nova chave e executar migração controlada que
  leia com a chave anterior e regrave ciphertext/hash; a chave anterior deve
  permanecer disponível apenas durante a janela de migração.
- **Falha segura:** sem chave configurada, criação ou recuperação idempotente
  falha com erro interno; nenhum token é derivado de `Idempotency-Key`.
- **Observabilidade:** tokens, chaves e ciphertext não entram em logs. Falhas
  registram somente o `resumeId` e a mensagem sanitizada do erro.
