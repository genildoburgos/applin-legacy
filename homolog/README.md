# Homologação

Esta pasta é o pacote que a pipeline publica em `/opt/applin/homolog` na VPS.

O Compose mantém:

- `front`: imagem `genildodocker/applin-front-seo`;
- `api`: imagem `genildodocker/applin-api`;
- `gotenberg`: renderização de PDF;
- `redis`: cache local da API;
- `dynamodb`: DynamoDB Local persistido para os dados da homologação;
- `dynamodb-init`: provisiona as tabelas e índices da homologação;
- `tunnel`: Cloudflare Tunnel `applin-teste`.

PostgreSQL, migrations, n8n e Evolution API ficam fora da homologação. A API
usa DynamoDB Local e S3 DEV, configurados no `.env` da instalação. O tunnel
encaminha `teste.applin.com.br` para `front:3000` e
`api-teste.applin.com.br` para `api:3000`.

## Configuração inicial na VPS

Crie o secret `HOMOLOG_ENV` no repositório copiando `.env.example` e
preenchendo as credenciais DEV do S3 e o `TUNNEL_TOKEN`. Não versione o `.env`
real.

Também configure `HOMOLOG_NEXT_PUBLIC_API_URL` como variável ou secret do
repositório. Ela é usada no build do Next.js e deve apontar para
`https://api-teste.applin.com.br`.

As aplicações não publicam portas na VPS; o acesso externo ocorre
exclusivamente pelas rotas do Cloudflare Tunnel.

## Execução manual

```bash
cd /opt/applin/homolog
docker compose --env-file .env --env-file .env.infrastructure pull
docker compose --env-file .env --env-file .env.infrastructure up -d --wait --wait-timeout 180
docker compose --env-file .env --env-file .env.infrastructure ps
```

O volume `dynamodb_data` mantém os dados entre recriações. Para limpar os dados
locais, remova os volumes com `docker compose down -v`; isso também remove o
volume do Redis.

O `dynamodb-init` é iniciado após o processo do DynamoDB Local subir e aguarda
a API responder usando o SDK da AWS antes de provisionar as tabelas. O
provisionador é idempotente e registra a duração de cada tabela nos logs,
permitindo distinguir cold start de lentidão no banco.

## Limites da VPS

Os limites de memória do Compose somam aproximadamente `1,5 GiB`:

- front: `128 MB`;
- API: `384 MB`;
- Gotenberg: `384 MB`;
- DynamoDB Local: `384 MB`;
- DynamoDB init: `128 MB`;
- Redis: `64 MB`;
- tunnel: `64 MB`.

Isso mantém o stack abaixo de `2 GB` de memória limitada, deixando margem para
o sistema operacional da VPS.
