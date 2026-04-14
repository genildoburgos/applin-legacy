# Mini Tutorial: Google OAuth no `.env` (NestJS + JWT proprio)

## Objetivo
Configurar corretamente as credenciais do Google OAuth para o fluxo hibrido (login local + login Google), mantendo o JWT do sistema como token final.

## O que voce precisa criar no Google Cloud

No [Google Cloud Console](https://console.cloud.google.com/):

1. Criar ou selecionar um projeto.
2. Configurar a tela de consentimento OAuth.
3. Criar credenciais do tipo **OAuth client ID** com tipo **Web application**.
4. Informar:
   - **Authorized JavaScript origins**: URL do frontend
   - **Authorized redirect URIs**: callback da API (`/auth/google/callback`)

Depois disso, o Google fornece:
- `Client ID`
- `Client Secret`

Esses dois valores vao para o `.env`.

---

## Variaveis necessarias no `.env`

Exemplo minimo:

```env
JWT_SECRET=change_me_to_strong_secret_key_min_32_chars

FRONTEND_URL=http://localhost:3001
GOOGLE_AUTH_SUCCESS_REDIRECT_URL=http://localhost:3001/auth/google/callback

GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
```

## Significado de cada variavel

- `GOOGLE_CLIENT_ID`: identificador publico do app OAuth.
- `GOOGLE_CLIENT_SECRET`: segredo do app OAuth (nunca expor no frontend).
- `GOOGLE_CALLBACK_URL`: endpoint da API que recebe retorno do Google.
- `FRONTEND_URL`: fallback de redirecionamento final apos login social.
- `GOOGLE_AUTH_SUCCESS_REDIRECT_URL`: URL final preferencial para redirecionar com token.

---

## Mapeamento por ambiente

## Local
- `GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback`
- `GOOGLE_AUTH_SUCCESS_REDIRECT_URL=http://localhost:3001/auth/google/callback`

## Producao (exemplo)
- API: `https://api.seudominio.com`
- Front: `https://app.seudominio.com`
- `GOOGLE_CALLBACK_URL=https://api.seudominio.com/auth/google/callback`
- `GOOGLE_AUTH_SUCCESS_REDIRECT_URL=https://app.seudominio.com/auth/google/callback`

Importante: as URLs de producao devem estar registradas no Google Cloud exatamente como usadas pela aplicacao.

---

## Fluxo resumido

1. Front chama `GET /auth/google`.
2. Usuario autentica no Google.
3. Google redireciona para `GOOGLE_CALLBACK_URL`.
4. API faz merge/criacao da conta e gera JWT proprio.
5. API redireciona para `GOOGLE_AUTH_SUCCESS_REDIRECT_URL` com `access_token` (MVP).

---

## Checklist rapido de validacao

- [ ] `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` preenchidos.
- [ ] `GOOGLE_CALLBACK_URL` confere com redirect URI cadastrado no Google.
- [ ] `GOOGLE_AUTH_SUCCESS_REDIRECT_URL` aponta para rota real do frontend.
- [ ] `CORS_ORIGINS` inclui o frontend.
- [ ] Teste manual de `GET /auth/google` concluido com sucesso.

---

## Erros comuns

- `redirect_uri_mismatch`: callback diferente do cadastrado no Google.
- `invalid_client`: client id/secret incorretos.
- Login volta sem token no front: URL de redirect final errada ou sem rota de captura.
- Falha em merge por email: conta Google sem email verificado (bloqueada por regra de seguranca).
