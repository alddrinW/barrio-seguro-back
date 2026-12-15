# Documentación de Barrio Seguro · Web

Índice de toda la documentación que necesita quien trabaja en el frontend, incluida la del backend.

## Para empezar

| Documento | Para qué sirve |
|---|---|
| [README de la web](../README.md) | Instalación, estructura y qué falta antes de producción |
| [CONTRIBUIR.md](CONTRIBUIR.md) | Flujo de trabajo del equipo: commits directos en `develop-web`, pruebas, convención de mensajes |
| [GUIA_LAYOUTS.md](GUIA_LAYOUTS.md) | Cómo usar los layouts de morador y administración |
| [PLANTILLA_FEATURE.md](PLANTILLA_FEATURE.md) | Plantilla para documentar cada funcionalidad |

## Diseño y arquitectura

| Documento | Para qué sirve |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Cómo está organizado el código y cómo debe crecer |
| [DESIGN.md](DESIGN.md) | Tokens, componentes, accesibilidad y estados de pantalla |
| [INVENTARIO_88.csv](INVENTARIO_88.csv) | Las 88 pantallas de Figma por módulo |

## Conexión con el backend

| Documento | Para qué sirve |
|---|---|
| [MAPA_PANTALLAS.md](MAPA_PANTALLAS.md) | Qué historia de usuario y qué endpoints corresponden a cada pantalla |
| [CONTRATO_API.md](CONTRATO_API.md) | Sesión, errores, paginación, archivos y CORS |
| [backend/README.md](backend/README.md) | Índice de la documentación del backend (enlaces, sin copias) |

## Seguridad y privacidad

| Documento | Para qué sirve |
|---|---|
| [SECURITY.md](SECURITY.md) | Reglas de seguridad y lista de comprobación para cada PR |
| [PRIVACY.md](PRIVACY.md) | Qué datos se manejan, cómo mostrarlos y qué evitar |

## Bitácora de lo construido

| Carpeta | Contenido |
|---|---|
| [cambios/navigation/](cambios/navigation/) | Layouts, navegación y diálogo de emergencia (con capturas) |
| [cambios/mor-map/](cambios/mor-map/) | Inicio y mapa del morador: 9 pantallas y su cierre |
| [cambios/ui-kit/](cambios/ui-kit/) | Componentes compartidos del UI Kit y su catálogo `/dev/ui-kit` |
| [cambios/adm-terr/](cambios/adm-terr/) | Territorio: puntos públicos, censo, sectores y catálogos (16 referencias) |
| [cambios/adm-int/](cambios/adm-int/) | Red interbarrial: vínculos, mensajes y estadísticas (15 referencias) |
| [cambios/adm-dat/](cambios/adm-dat/) | Estadísticas, exportación simulada y paneles (4 referencias) |

## Mantenimiento

Para comprobar los enlaces de esta carpeta y que el índice del backend esté completo:

```bash
node scripts/check-docs-links.mjs
```
