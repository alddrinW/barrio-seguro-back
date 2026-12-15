# ==============================================================================
# Dockerfile para Dokploy (Contexto en Raíz del Repositorio)
# Plataforma: Dokploy / Docker Swarm / Traefik
# Puerto de exposición: 5000
# ==============================================================================

# ------------------------------------------------------------------------------
# 1. Etapa de Construcción (Build Stage)
# ------------------------------------------------------------------------------
FROM node:22-alpine AS builder

RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

# Copiar manifiestos desde backend/
COPY backend/package.json backend/package-lock.json ./
RUN npm ci || npm install

# Copiar esquema de Prisma y generar cliente
COPY backend/prisma ./prisma
RUN npx prisma generate

# Copiar configuración TypeScript y código fuente
COPY backend/tsconfig.json ./
COPY backend/src ./src

# Compilar TypeScript
RUN npm run build

# ------------------------------------------------------------------------------
# 2. Etapa de Ejecución de Producción (Runner Stage)
# ------------------------------------------------------------------------------
FROM node:22-alpine AS runner

RUN apk add --no-cache openssl libc6-compat dumb-init

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 appuser

COPY backend/package.json backend/package-lock.json ./
RUN (npm ci --omit=dev || npm install --omit=dev) && npm cache clean --force

COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/swagger ./src/swagger
COPY --from=builder /app/src/swagger ./dist/swagger

RUN chown -R appuser:nodejs /app

USER appuser

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

ENTRYPOINT ["/usr/bin/dumb-init", "--"]

CMD ["node", "dist/server.js"]
