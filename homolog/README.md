# Homologação

Esta pasta é o pacote que a pipeline publica em `/opt/applin/homolog` na VPS.

O Compose é propositalmente enxuto. Ele mantém somente:

- `front`: imagem `genildodocker/applin-front-seo`;
- `api`: imagem `genildodocker/applin-api`;
- `gotenberg`: renderização de PDF necessária pelos fluxos de currículo;
- `redis`: cache local da API;
- `tunnel`: Cloudflare Tunnel `applin-teste`.

PostgreSQL, migrations, n8n, Evolution API e Docker Socket Proxy ficam fora da
homologação. A API usa DynamoDB e S3 DEV externos, configurados no `.env` da
instalação. O tunnel encaminha `teste.applin.com.br` para `front:3000` e
`api-teste.applin.com.br` para `api:3000`.

## Configuração inicial na VPS

Crie o secret `HOMOLOG_ENV` no repositório copiando `.env.example` e preenchendo as
credenciais DEV e o `TUNNEL_TOKEN` do tunnel `applin-teste`. Não versione o `.env`
real.

Também configure `HOMOLOG_NEXT_PUBLIC_API_URL` como variável (ou secret) do
repositório. Ela é usada no build do Next.js e deve apontar para a API acessível
pelo navegador: `https://api-teste.applin.com.br`.

As aplicações não publicam portas na VPS; o acesso externo ocorre exclusivamente
pelas rotas do Cloudflare Tunnel.

## Execução manual

```bash
cd /opt/applin/homolog
docker compose --env-file .env --env-file .env.infrastructure pull
docker compose --env-file .env --env-file .env.infrastructure up -d --wait --wait-timeout 180
docker compose --env-file .env --env-file .env.infrastructure ps
```
