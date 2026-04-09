# Plano de Implementação — Auth Híbrida (Local + Google)

## Objetivo
Adicionar autenticação híbrida ao SaaS NestJS com DynamoDB, mantendo o JWT próprio como saída final do fluxo de login.

## Escopo inicial
- Login local com `email` + `password`.
- Login social com Google OAuth 2.0.
- Merge automático por `email` quando a conta já existir.
- Criação de conta sem senha quando o usuário vier apenas do Google.
- Emissão do JWT do sistema após autenticação bem-sucedida.

## Modelagem do usuário no DynamoDB
Manter compatibilidade com o modelo atual, com o menor schema possível para login híbrido.

### Campos existentes a preservar
- `id`
- `name`
- `email`
- `password` como opcional
- `role`
- `status`
- `createdAt`
- `updatedAt`

### Novos campos sugeridos
- `googleId`: identificador único do Google
- `avatarUrl`: string opcional

### Regra de acesso
- Se `password` existir, o usuário pode logar via Local.
- Se `googleId` existir, o usuário pode logar via Google.
- Se ambos existirem, a conta está merjada e o usuário usa o fluxo que preferir.

### Índices sugeridos
- Manter `EmailIndex`.
- Não criar `GoogleSubIndex`; o fluxo Google deve aproveitar o `EmailIndex`.

## Dependências a instalar
- `passport-google-oauth20`
- `@types/passport-google-oauth20`
- `@nestjs/passport` se já não estiver consolidado no módulo de auth.
- `passport`
- `passport-jwt`
- `passport-local`
- `@nestjs/jwt`

## Estrutura de arquivos esperada
- `src/core/auth/google.strategy.ts`
- `src/core/auth/auth.controller.ts`
- `src/core/auth/auth.service.ts`
- `src/core/auth/auth.module.ts`
- `src/core/auth/guard/*` para proteger callback e endpoints internos, se necessário
- `src/core/users/*` para ajuste do schema e dos contratos de persistência

## Fluxo de autenticação
### Login local
1. Receber `email` e `password`.
2. Buscar usuário por `email`.
3. Validar senha somente se a conta tiver credencial local.
4. Retornar JWT próprio.

### Login Google
1. Iniciar OAuth no endpoint do Google.
2. Receber callback com perfil Google.
3. O Google retorna `email` e `googleId`.
4. Buscar a conta pelo `EmailIndex`.
5. Se encontrar, injetar `googleId` no usuário se ainda não existir.
6. Se não encontrar, criar registro novo com `email` e `googleId`, sem `password`.
7. Emitir JWT próprio e redirecionar o usuário para o front-end.

## Regras de merge
- Se o `email` do Google já existir no banco, vincular `googleId` ao usuário existente.
- Se o usuário já tiver `googleId`, reutilizar a conta vinculada.
- Se o `email` vier ausente ou não verificado, impedir merge automático.
- Se a conta for Google-only, não exigir `password`.

## Ajustes esperados no serviço
- Criar método de login Google no `auth.service`.
- Centralizar geração do JWT no mesmo fluxo usado pelo login local.
- Ajustar validação local para não tentar autenticar usuários sem senha.
- Atualizar `users.service` para suportar busca por `email` e atualização do `googleId`.

## Redirecionamento para o front-end
- O login local continua retornando JSON com token.
- O login Google termina com `res.redirect()` para o front-end.
- O JWT pode seguir em cookie `HttpOnly` ou, no MVP, em query string temporária para captura no front.
- A estratégia de transporte do token deve ser definida antes da implementação final.

## Próximo passo de implementação
1. Instalar dependências.
2. Criar `google.strategy.ts`.
3. Atualizar `auth.controller.ts`.
4. Ajustar `auth.service.ts`.
5. Revisar `users` para persistência híbrida.
6. Validar o fluxo com JWT próprio.
