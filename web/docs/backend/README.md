# Documentación del backend, desde el frontend

Este archivo es un **índice**. No contiene copias de los documentos del backend: cada enlace apunta al archivo original en [`backend/`](../../../backend/). Por eso, cuando se actualiza un documento del backend, el cambio ya se ve aquí, sin copiar nada.

Lo único que hay que mantener a mano es **esta lista**: si se agrega, renombra o borra un documento en `backend/docs/` o `backend/rules/`, se actualiza aquí. El script de la sección 5 avisa cuando se olvida.

> Los enlaces son relativos y funcionan igual en GitHub, en el editor y en el disco, porque `web/` y `backend/` están en el mismo repositorio. Si algún día el backend pasa a otro repositorio, este índice debe convertirse en enlaces absolutos.

Índice general de la documentación: [`../README.md`](../README.md).

---

## 1. Qué leer primero (para quien programa el front)

| Necesito… | Leer |
|---|---|
| Saber qué endpoint usa cada pantalla | [MAPA_PANTALLAS.md](../MAPA_PANTALLAS.md) |
| Saber cómo autenticarme, paginar, subir archivos | [CONTRATO_API.md](../CONTRATO_API.md) |
| La lista exacta de rutas y cuerpos de petición | [Swagger (JSON)](../../../backend/src/swagger/swagger.json), o `/api/docs` con el backend en marcha |
| Qué cambió en la V2 de la API | [Informe final V2](../../../backend/docs/v2/INFORME_FINAL_V2.md) |
| Qué debe pasar en una pantalla (flujos, estados de interfaz) | La historia de usuario correspondiente (sección 3) |

> **Atención:** los ejemplos de petición y respuesta dentro de las historias de usuario son de la V1 y pueden estar desfasados. Ante una diferencia manda el Swagger.

## 2. Requerimientos

| Documento | Contenido |
|---|---|
| [Requisitos V1](../../../backend/docs/requirements/REQUISITOS_V1.md) | Problema, objetivo, alcance, actores y los 42 requisitos funcionales (RF-01 a RF-42) en lenguaje de negocio |
| [Especificación técnica](../../../backend/docs/requirements/REQUIREMENTS.md) | Los 42 RF en detalle, requisitos no funcionales (RNF), reglas de negocio (RN), roles y permisos, riesgos y fases |
| [Backlog maestro](../../../backend/docs/backlog.md) | Las 14 historias con sus endpoints y la matriz RF → HU |

## 3. Historias de usuario

Cada historia tiene 11 secciones: metadatos, definición, contexto, precondiciones, flujo principal, flujos alternativos, criterios de aceptación (Given-When-Then), reglas de negocio, contrato de API (con estados de interfaz), endpoints y modelos, y pruebas. Lo más útil para el front: **secciones 5, 6, 7 y 9.3**.

| HU | Tema | Documento |
|---|---|---|
| HU-001 | Registro de vecinos, verificación de pertenencia y gestión territorial | [HU-001](../../../backend/docs/HU/HU-001-registro-verificacion-vecinos-sectores.md) |
| HU-002 | Autenticación, roles, invitaciones y traspaso de presidencia | [HU-002](../../../backend/docs/HU/HU-002-autenticacion-roles-invitaciones-traspaso-presidencia.md) |
| HU-003 | Creación, tipificación y geolocalización de reportes con evidencia | [HU-003](../../../backend/docs/HU/HU-003-reporte-incidentes-multimedia-geolocalizacion.md) |
| HU-004 | Validación previa, ciclo de vida y moderación de reportes | [HU-004](../../../backend/docs/HU/HU-004-validacion-previa-ciclo-vida-moderacion-reportes.md) |
| HU-005 | Botón de pánico, alertas de emergencia y notificaciones | [HU-005](../../../backend/docs/HU/HU-005-boton-panico-alertas-emergencia-multicanal.md) |
| HU-006 | Red interbarrial y alertas compartidas | [HU-006](../../../backend/docs/HU/HU-006-red-interbarrial-vinculacion-alertas-compartidas.md) |
| HU-007 | Derivación a autoridades y API de integración externa | [HU-007](../../../backend/docs/HU/HU-007-derivacion-institucional-autoridades-api-integracion.md) |
| HU-008 | Aviso de ausencia del hogar y vigilancia selectiva | [HU-008](../../../backend/docs/HU/HU-008-prevencion-aviso-ausencia-vigilancia-selectiva.md) |
| HU-009 | Personas vulnerables, red de apoyo y violencia intrafamiliar | [HU-009](../../../backend/docs/HU/HU-009-registro-reservado-personas-vulnerables-violencia-intrafamiliar.md) |
| HU-010 | Grupos comunitarios, convocatorias y calendario | [HU-010](../../../backend/docs/HU/HU-010-grupos-comunitarios-convocatorias-calendario.md) |
| HU-011 | Votaciones y encuestas (un voto por vecino) | [HU-011](../../../backend/docs/HU/HU-011-votaciones-encuestas-comunitarias-un-voto.md) |
| HU-012 | Solicitudes de mejoras de infraestructura | [HU-012](../../../backend/docs/HU/HU-012-solicitudes-mejoras-infraestructura-respaldo-vecinal.md) |
| HU-013 | Moderación, sanciones y bitácora de auditoría | [HU-013](../../../backend/docs/HU/HU-013-moderacion-regimen-sancionatorio-bitacora-auditoria.md) |
| HU-014 | Zonas críticas y estadísticas exportables | [HU-014](../../../backend/docs/HU/HU-014-inteligencia-territorial-zonas-criticas-estadisticas-exportables.md) |

## 4. Documentación técnica y de la V2

| Documento | Contenido |
|---|---|
| [Documentación técnica integral](../../../backend/docs/documentacion/DOCUMENTATION.md) | Arquitectura en capas, diagrama entidad-relación y diagramas de secuencia entre roles |
| [Arquitectura del backend](../../../backend/rules/architecture.md) | Capas, módulos y estructura de carpetas del backend |
| [Estado de endpoints V2](../../../backend/docs/v2/ESTADO_ENDPOINTS_V2.md) | Qué existía, qué estaba incompleto y qué faltaba antes de la V2 |
| [Informe final V2](../../../backend/docs/v2/INFORME_FINAL_V2.md) | Qué se creó, qué contratos cambiaron, decisiones por defecto, pendientes y variables de entorno |
| [Reporte técnico del backend](../../../backend/docs/docs_backend/report-backend-barrio-seguro.md) | Reporte de ingeniería y backlog de endpoints (versión V1) |
| [Reporte de Dockerfile y Dokploy](../../../backend/docs/docs_backend/report-dockerfile-dokploy.md) | Despliegue del backend en el puerto 5000 |
| [Swagger (OpenAPI 3.0.3)](../../../backend/src/swagger/swagger.json) | 138 operaciones. Se regenera con `npm run swagger:generate` en `backend/` |

## 5. Cómo se mantiene al día

1. **Cambia el contenido de un documento del backend:** no hay que hacer nada aquí.
2. **Se agrega, renombra o borra un documento del backend:** actualizar la tabla que corresponda.
3. **Comprobar que nada quedó roto ni olvidado**, desde `web/`:

   ```bash
   node scripts/check-docs-links.mjs
   ```

   El script revisa que todos los enlaces relativos y los anclajes de `web/docs/` existan, y que **todo** archivo `.md` de `backend/docs/` y `backend/rules/` esté listado en este índice. Termina con error si algo falla.
4. **Cambia un endpoint:** correr `npm run swagger:generate` en `backend/` y revisar [MAPA_PANTALLAS.md](../MAPA_PANTALLAS.md) y [CONTRATO_API.md](../CONTRATO_API.md).
