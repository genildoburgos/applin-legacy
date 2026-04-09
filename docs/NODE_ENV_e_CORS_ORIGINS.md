# NODE_ENV e CORS_ORIGINS - Guia Completo

## 📋 Visão Geral

Estas duas variáveis de ambiente controlam aspectos críticos de segurança e operação da API:

- **NODE_ENV**: Define o ambiente de execução (development, staging, production, test)
- **CORS_ORIGINS**: Lista de origens permitidas para requisições cross-origin

## NODE_ENV

### O que É?

`NODE_ENV` distingue o ambiente onde a API está rodando. Isso afeta:
- Disponibilidade do Swagger (desabilitado em produção)
- Nível de logging
- Tratamento de erros
- Caching HTTP
- Validações de segurança

### Valores Aceitos

```typescript
enum Environment {
  DEVELOPMENT = 'development',  // Padrão: debug ativo, Swagger habilitado
  PRODUCTION = 'production',    // Produção: Swagger desabilitado, otimizado
  STAGING = 'staging',          // Staging: similiar ao production para testes
  TEST = 'test',                // Testes: sem logging, execução rápida
}
```

### Exemplos de Uso

**Desenvolvimento Local:**
```bash
export NODE_ENV=development
npm run start:dev
# ✅ Swagger disponível em http://localhost:3000/api
# ✅ Logs detalhados
# ✅ Hot reload ativo
```

**Produção:**
```bash
export NODE_ENV=production
npm run start:prod
# ✅ Swagger desabilitado
# ✅ Otimizações ativas
# ✅ Sem informações de debug
```

**Docker (Production):**
```dockerfile
ENV NODE_ENV=production
```

### Checklist de Segurança (NODE_ENV)

- [ ] Em produção: `NODE_ENV=production` é obrigatório
- [ ] Swagger está desabilitado quando `NODE_ENV=production`
- [ ] Erros não expõem stack traces em produção
- [ ] Cache HTTP está habilitado

## CORS_ORIGINS

### O que É?

CORS (Cross-Origin Resource Sharing) controla **de quais domínios** o browser permite requisições à sua API. `CORS_ORIGINS` lista as origens permitidas.

### Por Que É Importante?

Sem CORS adequado:
- ❌ Qualquer site pode fazer requisições à sua API (segurança)
- ❌ Usuários não conseguem usar a aplicação frontend

### Configuração

**Formato:**
```env
CORS_ORIGINS=origin1,origin2,origin3
```

**Exemplos:**

```env
# Local
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# Staging
CORS_ORIGINS=https://staging.example.com,https://admin-staging.example.com

# Production
CORS_ORIGINS=https://example.com,https://app.example.com

# Desabilitar CORS (bloqueia todas)
CORS_ORIGINS=
```

### Comportamento de Parsing

```typescript
const corsOriginsStr = process.env.CORS_ORIGINS ?? '';
const corsOrigins = corsOriginsStr
  .split(',')                          // Separa por vírgula
  .map((origin) => origin.trim())      // Remove espaços
  .filter((origin) => origin.length > 0); // Remove vazios

app.enableCors({
  origin: corsOrigins.length > 0 ? corsOrigins : false,
  credentials: true,
});
```

**Resultados:**

| Valor | Resultado |
|-------|-----------|
| `` (vazio) | CORS **bloqueado** (⚠️) |
| `http://localhost:3000` | Apenas localhost:3000 permitido |
| `http://localhost:3000,http://localhost:3001` | Ambos permitidos |
| ` http://localhost:3000 , http://localhost:3001 ` | Espaços removidos, ambos permitidos ✅ |

### ⚠️ Armadilhas Comuns

**❌ PROBLEMA 1: Espaços incorretos**
```env
# ❌ Errado
CORS_ORIGINS=http://localhost:3000, http://localhost:3001

# ✅ Correto
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

**❌ PROBLEMA 2: CORS vazio em produção**
```env
# ❌ Errado - Frontend não consegue acessar
CORS_ORIGINS=

# ✅ Correto
CORS_ORIGINS=https://app.example.com
```

**❌ PROBLEMA 3: `http://` vs `https://`**
```env
# ❌ Erro - certificado inválido
CORS_ORIGINS=https://insecure-site.com

# ✅ Correto - match exato
CORS_ORIGINS=https://secure-site.com
```

### Testando CORS

**Via curl:**
```bash
# Test local
curl -H "Origin: http://localhost:3000" \
     -H "Access-Control-Request-Method: GET" \
     http://localhost:3000/api

# Test produção
curl -H "Origin: https://example.com" \
     -H "Access-Control-Request-Method: GET" \
     https://api.example.com/
```

**Via browser console:**
```javascript
// Este fetch funcionará se CORS_ORIGINS incluir a origem
fetch('http://localhost:3000/candidates', {
  method: 'GET',
  credentials: 'include',
  headers: { 'Authorization': 'Bearer token...' }
});
```

## Configuração por Ambiente

### 🔵 Development

```env
NODE_ENV=development
CORS_ORIGINS=http://localhost:3000,http://localhost:3001,http://127.0.0.1:3000
```

**Efeitos:**
- Swagger habilitado
- Logs verbosos
- CORS permite local desenvolvimento

### 🟡 Staging

```env
NODE_ENV=staging
CORS_ORIGINS=https://staging.example.com,https://admin-staging.example.com
```

**Efeitos:**
- Similar a produção para testes
- CORS restrito a staging

### 🔴 Production

```env
NODE_ENV=production
CORS_ORIGINS=https://example.com,https://app.example.com
```

**Efeitos:**
- Swagger **desabilitado**
- Otimizações ativas
- CORS restritivo

## Validação e Ciclo de Vida

### 1. Bootstrap (main.ts)

```typescript
const configService = app.get(ConfigService);
const isProduction = configService.isProduction;
const corsOrigins = configService.corsOrigins;

logger.log(`🚀 NODE_ENV: ${configService.nodeEnv}`);
logger.log(`🔒 CORS Origins: ${corsOrigins.length > 0 ? corsOrigins.join(', ') : 'disabled'}`);
```

### 2. Validação (environment.ts)

```typescript
// ✅ NODE_ENV é validado contra enum Environment
// ✅ CORS_ORIGINS é parseado e trimado
// ✅ Variáveis obrigatórias são verificadas
function validateEnvironment(): EnvironmentConfig {
  // Lança erro se config inválida
}
```

### 3. Acesso Tipado (ConfigService)

```typescript
// ❌ Evite
const isProduction = process.env.NODE_ENV === 'production';

// ✅ Use
const isProduction = configService.isProduction;
const corsOrigins = configService.corsOrigins;
```

## Checklist de Release

### ✅ Para Produção

- [ ] `NODE_ENV=production`
- [ ] `CORS_ORIGINS` contém **apenas** domínios de produção (sem localhost)
- [ ] Swagger desabilitado (verificar em logs: "🔒 Swagger desabilitado em produção")
- [ ] `corsOrigins.length > 0` (CORS não pode estar vazio)
- [ ] URL do frontend não tem barra final: `https://example.com` (não `https://example.com/`)
- [ ] Certificado SSL/TLS válido em todas as origens CORS

### ⚠️ Teste Antes de Deploy

```bash
# Build
npm run build

# Test
NODE_ENV=production npm run test

# Local validation
NODE_ENV=production PORT=3000 node dist/main
# Esperar por: "✅ Servidor rodando na porta 3000"
# Esperar por: "🔒 Swagger desabilitado em produção"
```

## Referência Rápida

| Variável | Uso | Exemplo | Obrigatório? |
|----------|-----|---------|--------------|
| `NODE_ENV` | Define ambiente | `production` | ✅ Sim (padrão: `development`) |
| `CORS_ORIGINS` | Origens permitidas | `https://app.com,https://admin.com` | ⚠️ Sim em produção |

## Recursos Adicionais

- [MDN: CORS](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/CORS)
- [NestJS: CORS](https://docs.nestjs.com/security/cors)
- [ConfigService Tipado](./src/config/config.module.ts)
- [Exemplo .env](../.env.example)
