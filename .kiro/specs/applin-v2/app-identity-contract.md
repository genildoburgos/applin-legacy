# Contrato de identidade do `/app`

`accountId` é UUID/ULID estável, independente de `candidateId` e da autenticação administrativa. Login usa link mágico ou código de uso único enviado ao e-mail; o desafio expira, é rate-limited e armazenado somente em hash. A resposta de solicitação não permite enumeração. Sessão usa cookie `Secure`, `HttpOnly`, `SameSite=Lax` ou equivalente. `AdminAuthGuard`, JWT administrativo e credenciais de admin não são reutilizados.

Fluxo: `POST /app/auth/request` → `POST /app/auth/verify` → criar/obter `accountId` → localizar `anon_<email_normalizado>` → claim idempotente. Claim associa `candidate_profiles.accountId` à conta, preserva `candidateId` e registra `claimId`, conta, candidato, versão, data e resultado sem token/PII desnecessária. Repetição retorna o mesmo resultado.

Toda leitura, edição, download e abertura verifica no backend `resume.candidateId → candidateProfile.accountId → session.accountId`; falha de ownership não revela recurso. Conhecer e-mail ou `candidateId` não concede acesso. Rotas futuras incluem auth, logout, claims, lista, abertura e criação manual. `/app/*` é `noindex, follow`. Assinatura e cobrança recorrente estão fora do escopo.
