# V2-041 — Fundação de identidade do `/app`

## Persistência

- `app_accounts`: chave `id=account_<sha256(normalizedEmail)>`; armazena
  `emailHash`, e-mail normalizado para entrega, `emailVerifiedAt`,
  `candidateProfileId` opcional e timestamps.
- `app_auth_challenges`: chave `id=challenge_<sha256(normalizedEmail)>`;
  armazena somente `codeHash`, expiração, tentativas, uso e cooldown.
- `app_sessions`: chave determinística derivada do hash do token; armazena
  `accountId`, somente `tokenHash`, criação, expiração e revogação.

Os nomes das tabelas são configuráveis por `APP_ACCOUNTS_TABLE`,
`APP_AUTH_CHALLENGES_TABLE` e `APP_SESSIONS_TABLE`. Nenhuma credencial de
entrega de e-mail é configurada nesta tarefa.

## Fluxo e segurança

`POST /app/auth/request` sempre retorna `{ "accepted": true }`, inclusive para
endereços inexistentes. O código de seis dígitos expira em 10 minutos, tem
cooldown de 60 segundos e máximo de cinco tentativas. `POST /app/auth/verify`
consome o desafio uma única vez, marca o e-mail como verificado e cria uma
sessão de 30 dias. Códigos, tokens e segredos nunca são persistidos em texto
puro nem enviados para logs.

`AppAuthGuard` é independente de `AdminAuthGuard` e valida ownership pelo
`accountId` da sessão. O vínculo com `candidateProfileId` existe no modelo e
possui operação backend explícita; claim amplo de currículos permanece fora de
V2-041.

O adapter padrão de entrega não envia e-mails reais. Um adapter SES/link
mágico poderá ser configurado em uma tarefa posterior com autorização própria.
As rotas e superfícies `/app/*` devem permanecer `noindex` no frontend.
