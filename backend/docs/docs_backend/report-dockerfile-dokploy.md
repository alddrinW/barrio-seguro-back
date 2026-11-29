# Reporte Técnico: Dockerfile y Despliegue en Dokploy (Puerto 5000)
## Barrio Seguro Backend - Sistema de Reportes Interbarrial

---

## 1. Objetivo del Cambio
Crear la configuración de contenedorización para producción mediante un `Dockerfile` multi-etapa (*multi-stage build*) optimizado para **Dokploy** (orquestador sobre Docker/Traefik) en un servidor real, configurando el puerto de escucha y exposición en el **5000**, asegurando la generación del cliente Prisma para Linux Alpine, la compatibilidad con OpenAPI Swagger UI, el manejo ordenado de señales (`dumb-init`) y la ejecución segura con usuario sin privilegios root.

---

## 2. Archivos Creados y Modificados

### Archivos Creados:
- **`backend/Dockerfile`:** Configuración multi-etapa (`builder` y `runner`) sobre `node:22-alpine` para despliegues con contexto `/backend`. Expone el puerto `5000` con `HEALTHCHECK` activo en `/api/health`.
- **`Dockerfile` (raíz):** Configuración espejo para despliegues directos desde la raíz del repositorio (`Context: /`) en Dokploy, evitando errores de build context.
- **`backend/.dockerignore` & `.dockerignore`:** Exclusión estricta de `node_modules`, `dist`, `.env`, secretos, pruebas y documentación para acelerar transferencias y proteger credenciales.
- **`backend/.env.example`:** Plantilla sincronizada de variables de entorno para producción (`PORT=5000`, `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`).

### Archivos Modificados:
- **`backend/src/config/env.ts`:** Actualizado el puerto por defecto a `5000` (`PORT: parseInt(process.env.PORT || "5000", 10)`).
- **`backend/package.json`:** Traslado de `prisma` a `dependencies` para permitir operaciones de migración (`npx prisma db push`) dentro del contenedor en Dokploy y adición de scripts `start:prod` y `prisma:generate`.
- **`backend/src/routes/index.ts`:** Carga resiliente de la especificación OpenAPI Swagger 3.0 con soporte automático para ubicaciones en desarrollo y en contenedor (`src/swagger/swagger.json`, `dist/swagger/swagger.json`).

---

## 3. Configuración para el Despliegue en Dokploy

En el panel de Dokploy del servidor:
1. **Crear Aplicación:** Seleccionar fuente **GitHub / Git** con el repositorio `barrio-seguro-back`.
2. **Build Type:** Seleccionar **Dockerfile**.
3. **Rutas en Dokploy (2 alternativas soportadas):**
   - **Opción A (Recomendada si el contexto es backend):**
     - *Dockerfile Path:* `/backend/Dockerfile`
     - *Docker Context Path:* `/backend`
   - **Opción B (Contexto Raíz):**
     - *Dockerfile Path:* `/Dockerfile`
     - *Docker Context Path:* `/`
4. **Configuración de Red y Puertos:**
   - *Container Port:* `5000`
   - Traefik enrutará el dominio (ej. `api.barrioseguro.ec`) directamente al puerto interno `5000`.
5. **Variables de Entorno (Environment en Dokploy):**
   - `NODE_ENV=production`
   - `PORT=5000`
   - `DATABASE_URL=postgresql://usuario:contraseña@servidor-db:5432/barrio_seguro_db?schema=public`
   - `JWT_SECRET=<secreto_largo_y_seguro>`
   - `JWT_EXPIRES_IN=24h`
   - `CORS_ORIGIN=*`
6. **Comando de Migración Inicial (Pre-deploy o en Terminal Dokploy):**
   - `npx prisma db push` o `npx prisma migrate deploy`

---

## 4. Verificación y Pruebas
- **Compilación TypeScript:** Verificada con `npm run build` (`tsc`) con 0 errores.
- **Pruebas de Integración:** Ejecutado `npm test` con las 15 fases completas pasando al 100% contra PostgreSQL 18 real.
- **Limpieza:** No se dejó ningún script auxiliar o archivo huérfano de pruebas en el repositorio.
