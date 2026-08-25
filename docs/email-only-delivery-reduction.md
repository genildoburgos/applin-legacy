# Entrega do Applin centrada em e-mail

## Fluxo alvo

1. Mercado Pago confirma o pagamento no webhook.
2. A API cria o kit e gera todos os entitlements do plano.
3. Cada material é salvo no S3 sob `kits/<kitId>/...`.
4. Quando todos os materiais estão `COMPLETED`, a API envia um único e-mail transacional com um link S3 permanente para cada material.
5. O pedido só vira `APPROVED_CREDITED` depois que o SES aceita o e-mail. Falhas ficam em `CREDIT_FAILED` e são tentadas novamente pelo recovery.

## Inventário DynamoDB

| Tabela | Decisão | Motivo |
| --- | --- | --- |
| `transactions` | Manter | Idempotência do webhook, validação do valor, status da entrega e reenvio operacional. |
| `kits` | Manter | Estado por material, chaves S3 e recuperação sem regenerar o kit. |
| `delivery_failures` | Manter por enquanto | DLQ para falhas de geração; pode ser substituída por alertas/observabilidade depois de estabilizar o fluxo. |
| `resumes` | Manter | Fonte de dados para gerar os materiais e artefatos PDF/DOCX. |
| `resume_analyses` | Manter | Fonte do relatório ATS. |
| `resume_extractions` | Manter | Pipeline temporário de extração; TTL já limita retenção. |
| `candidate_profiles` | Manter temporariamente | Ainda resolve `candidateId`, e-mail anônimo e autorização dos drafts/artefatos no formulário público. Remover somente após migrar esses campos para `resumes`. |
| `leads` | Manter apenas se captura de leads continuar ativa | Não participa da entrega pós-pagamento. |
| `email_campaigns` | Removida do Terraform | Nenhum módulo ativo da API usa a tabela; campanhas foram desativadas. Fazer a exclusão física após backup/verificação do ambiente. |
| `app_accounts`, `app_auth_challenges`, `app_auth_sessions` | Removidas do Terraform e da API | Eram exclusivas do login, histórico e entrega no aplicativo. Fazer a exclusão física das tabelas existentes após backup/verificação do ambiente. |

## Fluxos que deixam de ser caminho de entrega

- Página do pedido, polling de progresso e `regenerate-files` não devem ser usados para entregar materiais.
- O controller HTTP de kits foi removido do composition root; a entrega interna usa `KitRepository`/`DeliveryService` sem endpoints de app.
- Links presignados deixam de ser usados no fluxo de entrega. O Terraform publica somente `kits/*`; uploads de CV fora desse prefixo continuam privados.
- O e-mail de confirmação de pagamento não aponta mais para a página do pedido como mecanismo de acesso aos materiais.

## Pré-requisitos de infraestrutura

Aplicar `enable_public_s3_delivery = true` no ambiente que fará a entrega por links permanentes. Os objetos devem continuar com chaves imprevisíveis. Caso a política de privacidade exija acesso revogável, links S3 permanentes não são adequados; nesse caso, a alternativa é CloudFront com controle de acesso, que necessariamente volta a ter expiração/revogação.

## Decisão sobre candidate_profiles

`candidate_profiles` ainda não é uma tabela exclusiva do Canvas. O formulário
público atual a utiliza para criar o `candidateId` associado ao resume, recuperar o
e-mail anônimo do checkout, validar acesso ao draft e aos artefatos PDF/DOCX e
sincronizar dados básicos durante a edição.

Ela deve permanecer nesta fase. Se o produto deixar de precisar de perfil
reutilizável, a migração segura será incorporar `email`, ownership e os campos
básicos diretamente em `resumes`, remover `CandidateProfilesService` e só então
excluir a tabela. Um futuro Canvas no WhatsApp pode usar um storage específico de
sessão/conversa sem carregar esse modelo legado.
