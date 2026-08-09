# Relatorio de compatibilidade - Canvas fase 1

**Data:** 2026-08-05
**Escopo:** fase 1 da refatoracao arquitetural do Canvas

## Contratos preservados

- Rota de entrada: `/canvas`.
- Rota de resultado: `/canvas/resultado`.
- Recuperacao publica por query string: `/canvas/resultado?resumeId=...&token=...`.
- Reset explicito de sessao: `/canvas?new=true`.
- Chave do payload temporario: `applin_canvas_input_payload`.
- Chave do resultado persistido: `applin_canvas_resume_state`.
- Chave do draft do wizard: `applin-form-draft`.
- Chaves do contexto do assistente em `sessionStorage`.
- Banco IndexedDB do draft: `applin-draft-db`.
- Store IndexedDB: `files`.
- Chave do arquivo salvo no IndexedDB: `resume-file`.

## Formatos legados

A fase 1 manteve a leitura dos objetos legados sem envelope `version`.

Os validators adicionados aceitam o formato atual quando os campos obrigatorios existem e o TTL ainda esta valido. O envelope versionado previsto na spec continua reservado para uma fase posterior; ele nao foi exigido agora para evitar quebra de sessoes existentes.

## Fallbacks adicionados

- Payload de entrada invalido ou expirado retorna `null` e remove `applin_canvas_input_payload`.
- Draft invalido ou expirado retorna `null` e remove `applin-form-draft`.
- Resultado persistido invalido ou expirado remove `applin_canvas_resume_state` e usa o fallback ja existente do fluxo.
- JSON invalido em storage nao propaga exception para a tela.

## O que nao mudou

- Nenhum endpoint foi alterado.
- Nenhum nome de evento de analytics foi alterado.
- Nenhuma URL publica foi alterada.
- Nenhuma regra de preco, checkout ou oferta foi alterada.
- A arvore visual do Canvas e do Resultado nao foi reestruturada nesta fase.
