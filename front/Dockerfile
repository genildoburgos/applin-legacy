# =====================================================================
# Stage 1: builder — instala dependências e gera o build do Next.js
# =====================================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copia manifests primeiro para aproveitar o cache de layers do Docker
COPY package*.json ./
RUN npm ci

# Copia o restante do código e executa o build
COPY . .

ARG NEXT_PUBLIC_API_URL=https://api.applin.com.br
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm run build

# =====================================================================
# Stage 2: runner — imagem final enxuta para produção
# =====================================================================
FROM node:20-alpine AS runner

# Criar usuário não-root para segurança
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 -G nodejs

WORKDIR /app

ENV NODE_ENV=production
# Next.js escuta em 0.0.0.0 por padrão dentro do container
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# Copia apenas o necessário para executar em produção
COPY package*.json ./
RUN npm ci --omit=dev && \
    npm cache clean --force

# Copia o output do build
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

# Ajusta permissão para o usuário não-root
RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

# NOTE: Variáveis de ambiente públicas do Next.js (NEXT_PUBLIC_*)
# devem ser definidas em build-time (ARG/ENV no builder) ou
# fornecidas via env_file no compose para modo runtime.
# Consulte .env.example na raiz do repositório.
CMD ["npm", "run", "start"]
