# Flujo de trabajo
1. Tras aprobar e integrar la base: `git fetch origin`, `git switch develop-web`, `git pull --ff-only origin develop-web`.
2. Crear `git switch -c feature/web-<modulo>-<tarea>`; programar solo dentro de web/.
3. Ejecutar `npm ci`, `npm run lint`, `node --test`, `npm run build` desde web/.
4. Revisar `git status` y `git diff --stat`; añadir únicamente archivos del módulo. Commit descriptivo y push de la rama de funcionalidad.
5. Abrir Pull Request con base develop-web, comparar cambios, revisar y aprobar. No fusionar directo a main, develop ni develop-mobile.
6. El propietario configura protecciones si el plan y permisos lo permiten. Cambios en rutas globales, tokens y servicios comunes se coordinan con el líder. No duplicar dependencias ni alterar backend/, Dockerfile o .dockerignore sin aprobación.
7. Integrar periódicamente los avances de main o develop en develop-web mediante coordinación con backend y revisión; nunca reemplazar historia con force push.

## Criterios de aceptación por módulo
- Correspondencia con Figma e inventario; respetar estados y modales.
- Formularios y teclado, foco visible, errores comprensibles, carga y vacío.
- API y permisos confirmados; no asumir acceso por rol en frontend.
- Build, lint y tests correctos; no credenciales ni datos reales de prueba.
- PR incluye capturas y breve resumen de pruebas.
