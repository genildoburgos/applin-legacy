# ============================================
# Stage 1: Instalação de dependências
# ============================================
FROM node:20.18.1-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# ============================================
# Stage 2: Build da aplicação
# ============================================
FROM node:20.18.1-alpine AS builder

WORKDIR /app

ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_GA_MEASUREMENT_ID
ARG NEXT_PUBLIC_SERVICE_RESUME_OPTIMIZATION_PRICE_BRL
ARG NEXT_PUBLIC_SERVICE_RESUME_ADAPTATION_PRICE_BRL
ARG NEXT_PUBLIC_SERVICE_COVER_LETTER_PRICE_BRL
ARG NEXT_PUBLIC_SERVICE_APPLICATION_MATERIALS_PRICE_BRL
ARG NEXT_PUBLIC_SERVICE_INTERVIEW_PREPARATION_PRICE_BRL

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_GA_MEASUREMENT_ID=$NEXT_PUBLIC_GA_MEASUREMENT_ID
ENV NEXT_PUBLIC_SERVICE_RESUME_OPTIMIZATION_PRICE_BRL=$NEXT_PUBLIC_SERVICE_RESUME_OPTIMIZATION_PRICE_BRL
ENV NEXT_PUBLIC_SERVICE_RESUME_ADAPTATION_PRICE_BRL=$NEXT_PUBLIC_SERVICE_RESUME_ADAPTATION_PRICE_BRL
ENV NEXT_PUBLIC_SERVICE_COVER_LETTER_PRICE_BRL=$NEXT_PUBLIC_SERVICE_COVER_LETTER_PRICE_BRL
ENV NEXT_PUBLIC_SERVICE_APPLICATION_MATERIALS_PRICE_BRL=$NEXT_PUBLIC_SERVICE_APPLICATION_MATERIALS_PRICE_BRL
ENV NEXT_PUBLIC_SERVICE_INTERVIEW_PREPARATION_PRICE_BRL=$NEXT_PUBLIC_SERVICE_INTERVIEW_PREPARATION_PRICE_BRL

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* are compiled into the browser bundle. Fail during the image
# build instead of publishing an image that only breaks when a user checks out.
RUN test -n "$NEXT_PUBLIC_API_URL" || (echo "NEXT_PUBLIC_API_URL must be provided as a Docker build argument" >&2; exit 1)

RUN npm run build

# ============================================
# Stage 3: Imagem de produção
# ============================================
FROM node:20.18.1-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 -G nodejs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
