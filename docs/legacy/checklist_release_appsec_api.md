# Checklist de Release AppSec — API

## Gate obrigatório (bloqueante)
- [ ] `npm run build` sem erros
- [ ] `npm test -- --runInBand` sem falhas
- [ ] Endpoints administrativos protegidos com `AuthGuard` + `RolesGuard` + `@Roles(UserRole.ADMIN)`
- [ ] Swagger desabilitado em produção (`NODE_ENV=production`)
- [ ] Rate limit ativo globalmente e nas rotas críticas (`/auth/login`, `/users`, `/candidate-profile/upload`)

## Validações funcionais de segurança
- [ ] Usuário comum recebe `403` em `GET /users`
- [ ] Admin autenticado acessa `GET /users` com paginação (`limit`, `cursor`)
- [ ] Upload rejeita arquivo sem assinatura `%PDF-`
- [ ] Respostas públicas não retornam `pdfKey`, `pdfUrl`, `originalPdfKey`, `originalPdfUrl`
- [ ] Erros de extração não expõem mensagens internas

## Persistência e storage
- [ ] Lookup de login por email usa `Query` no `EmailIndex` (sem `Scan`)
- [ ] Presigned URL respeita faixa segura (mínimo 60s e máximo 3600s)
- [ ] Persistência de novos documentos usa `key` como referência principal

## Observabilidade segura
- [ ] Sem `console.log` em código de produção
- [ ] Logs de erro não incluem payloads sensíveis, segredos ou stack completo para cliente

## Aprovação final
- [ ] Revisão técnica de segurança concluída
- [ ] Evidências dos testes anexadas ao PR
- [ ] Aprovação do responsável técnico antes do deploy
