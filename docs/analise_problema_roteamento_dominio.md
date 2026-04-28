# Relatório de Análise: Falha de Roteamento de Domínio

## 1. Descrição do Problema
Identificamos que as requisições destinadas ao frontend (`applin.com.br`) estão sendo indevidamente encaminhadas para o servidor da API (`api.applin.com.br` ou o IP direto do backend). Isso causa erros **404 Not Found** em rotas que deveriam ser processadas pelo Next.js, como `/login` e `/cadastro`.

## 2. Evidências Técnicas
Nos logs da API (NestJS), observamos o seguinte erro:
```text
applin-api | [Nest] 7 - ERROR [GlobalExceptionFilter] {
  "method": "GET",
  "route": "/login",
  "statusCode": 404,
  "exceptionStack": "NotFoundException: Cannot GET /login"
}
```
**Análise:** 
- A rota `/login` não existe no backend. 
- No frontend (Next.js), existe um redirecionamento configurado no `next.config.ts` para `/curriculos/login`.
- Se o log aparece no NestJS, significa que o navegador "errou o endereço" do servidor ao tentar acessar o domínio principal.

## 3. Causas Prováveis

### A. Configuração de DNS (Mais provável)
O registro DNS para o domínio principal (`applin.com.br` ou `www.applin.com.br`) pode estar apontando para o mesmo endereço IP do servidor da API.
- **Correto:** `applin.com.br` -> IP/CNAME do Frontend (ex: Vercel).
- **Correto:** `api.applin.com.br` -> IP do Backend (NestJS).

### B. Configuração de Proxy Reverso (Nginx/Apache)
Se você utiliza um servidor próprio (VPS) com Nginx, o bloco `server` pode estar capturando todo o tráfego de forma genérica.
- **Erro comum:** O bloco da API está definido como `default_server` ou não possui um `server_name` específico, capturando requisições de qualquer domínio que aponte para aquele IP.

### C. Redirecionamento no Cloudflare/Vercel
Regras de página (Page Rules) ou configurações de redirecionamento de borda podem estar forçando o tráfego para o subdomínio `api.`.

## 4. Plano de Ação para Resolução

### Passo 1: Validar para onde o domínio aponta
Execute o comando abaixo no seu terminal local:
```bash
nslookup applin.com.br
nslookup api.applin.com.br
```
Se os IPs retornados forem **idênticos**, você confirmou que o DNS está unificado e o servidor não sabe separar o tráfego.

### Passo 2: Ajustar DNS
No seu painel de DNS (Registro.br, Cloudflare, GoDaddy):
1. Aponte o tipo **A** ou **CNAME** de `applin.com.br` para o endereço fornecido pela sua hospedagem frontend (ex: `76.76.21.21` para Vercel).
2. Certifique-se de que apenas `api.applin.com.br` aponte para o servidor backend.

### Passo 3: Revisar Nginx (Se aplicável)
Garanta que os blocos de servidor estejam separados:
```nginx
# Bloco do Frontend
server {
    server_name applin.com.br;
    location / {
        proxy_pass http://localhost:3000; # Porta do Next.js
    }
}

# Bloco da API
server {
    server_name api.applin.com.br;
    location / {
        proxy_pass http://localhost:3001; # Porta do NestJS
    }
}
```

## 5. Verificação da Correção
Após os ajustes, limpe o cache do navegador e tente acessar `applin.com.br/login`. O comportamento esperado é:
1. O navegador acessa o Frontend.
2. O Next.js intercepta `/login`.
3. O navegador é redirecionado para `applin.com.br/curriculos/login`.
4. A página carrega com sucesso sem registrar logs de 404 no backend.

---
**Data da Análise:** 28 de Abril de 2026
**Status:** Aguardando Ajuste de Infraestrutura
