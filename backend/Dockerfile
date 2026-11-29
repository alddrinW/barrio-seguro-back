# ==============================================================================
# Dockerfile Multi-Stage de Producción para Barrio Seguro Backend
# Plataforma: Dokploy / Docker Swarm / Traefik
# Puerto de exposición: 5000
# ==============================================================================

# ------------------------------------------------------------------------------
# 1. Etapa de Construcción (Build Stage)
# ------------------------------------------------------------------------------
FROM node:22-alpine AS builder

# Instalar dependencias del sistema necesarias para compilar Prisma y libc
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

# Copiar manifiestos de paquetes
COPY package.json package-lock.json ./

# Instalar dependencias completas para compilación (con fallback a npm install si hubiera desincronización)
RUN npm ci || npm install

# Copiar esquema de Prisma y generar el cliente para Linux Alpine
COPY prisma ./prisma
RUN npx prisma generate

# Copiar código fuente y configuración de TypeScript
COPY tsconfig.json ./
COPY src ./src

# Compilar TypeScript a JavaScript (genera dist/)
RUN npm run build

# ------------------------------------------------------------------------------
# 2. Etapa de Ejecución de Producción (Runner Stage)
# ------------------------------------------------------------------------------
FROM node:22-alpine AS runner

# Instalar dependencias de runtime (openssl para Prisma y dumb-init para gestión de señales)
RUN apk add --no-cache openssl libc6-compat dumb-init

WORKDIR /app

# Configuración de variables de entorno de producción
ENV NODE_ENV=production
ENV PORT=5000

# Crear usuario y grupo sin privilegios de root por seguridad
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 appuser

# Copiar manifiestos e instalar exclusivamente dependencias de producción
COPY package.json package-lock.json ./
RUN (npm ci --omit=dev || npm install --omit=dev) && npm cache clean --force

# Copiar cliente de Prisma generado y esquema
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/prisma ./prisma

# Copiar archivos compilados
COPY --from=builder /app/dist ./dist

# Copiar especificación Swagger OpenAPI para la documentación interactiva en /api/docs
COPY --from=builder /app/src/swagger ./src/swagger
COPY --from=builder /app/src/swagger ./dist/swagger

# Ajustar propiedad de archivos al usuario no root
RUN chown -R appuser:nodejs /app

# Usar usuario no root
USER appuser

# Exponer el puerto 5000 para Dokploy / Traefik
EXPOSE 5000

# Monitoreo de salud del contenedor
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

# dumb-init garantiza que las señales SIGTERM/SIGINT se propaguen a Node.js para un apagado limpio
ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# Comando de inicio del servidor en producción
CMD ["node", "dist/server.js"]
