# Flujo de trabajo — Barrio Seguro Web

## Alcance actual: fase 1 (interfaces)
Programar únicamente interfaces React, navegación, formularios, estados, modales e interacciones locales con datos ficticios. Los ajustes de UX/UI se realizan directamente en desarrollo y se documentan. La API, autenticación, permisos efectivos y lógica de negocio quedan para la fase 2. No realizar llamadas, alertas ni registros reales.

## Flujo de trabajo
1. Desde la raíz, con el árbol de trabajo limpio: `git fetch origin`, `git switch develop-web`, `git pull --ff-only origin develop-web`.
2. Crear `git switch -c feature/web-<modulo>-<tarea>`; trabajar exclusivamente en las carpetas autorizadas dentro de `web/`.
3. Desde `web/`, ejecutar `npm ci` al instalar o actualizar dependencias, `npm run dev` para visualizar, `npm run lint`, `node --test` y `npm run build` para verificar. No ejecutar las pruebas desde la raíz: incluyen backend.
4. Desde la raíz revisar `git status`, `git diff --stat` y `git diff`. Añadir rutas específicas con `git add -- <ruta>` (código, pruebas, documentación y evidencias autorizadas). Revisar `git diff --cached --name-status` y crear un commit descriptivo.
5. En la rama de la feature, ejecutar `git fetch origin` y `git merge origin/develop-web`. Si hay conflictos desconocidos, coordinar con el líder. Repetir las pruebas en `web/` y subir con `git push -u origin HEAD` (luego `git push`).
6. Abrir Pull Request con base `develop-web` y compare la rama de funcionalidad. Incluir resumen, pruebas, capturas y enlace relativo al Markdown de la feature. Solicitar revisión; no integrar el propio PR sin revisión. No realizar push directo a `main`, `develop` ni `develop-web`, ni integrar directamente a `develop-mobile`.
7. Tras confirmar la integración: `git switch develop-web`, `git pull --ff-only origin develop-web`, `git branch -d <rama-feature>` y `git fetch --prune`. Si no se puede borrar de forma segura, consultar; no forzar.
8. El propietario configura protecciones si el plan y los permisos lo permiten. Coordinar rutas globales, tokens y servicios comunes con el líder; no duplicar dependencias ni alterar `backend/`, Dockerfile o .dockerignore. Integrar periódicamente los avances de backend desde la rama acordada con su equipo mediante revisión; nunca reemplazar la historia con force push.

## Organización
- `src/features/<modulo>/`: `pages/`, `components/`, `modals/`, `data/` y `styles/` cuando se necesiten; conservar `Module.jsx` como entrada de desarrollo y actualizar `README.md` si cambia la organización.
- `src/app/`: rutas y layouts a cargo de Mateo. `src/shared/components/` y `src/shared/styles/`: coordinar con Juan Campana y Mateo.
- ADM-PART: Aidan trabaja en `groups/`, `polls/` e `infrastructure/`; Juan Fuentes en `events/`. El `Module.jsx` común se coordina con Mateo.
- No instalar dependencias sin autorización, no modificar el cliente API en fase 1, ni subir `.env`, credenciales, datos reales, `node_modules/`, `dist/` o ZIP temporales.
- No usar `git push --force`, `git push --force-with-lease` ni `git reset --hard` para solucionar conflictos.

## Criterios de aceptación por módulo — fase 1
- Correspondencia con Figma e inventario; preservar flujos, estados y modales. Justificar modificaciones o eliminaciones de UI.
- Reutilizar layouts y componentes, sin duplicar menús ni estilos globales. Consultar [GUIA_LAYOUTS.md](GUIA_LAYOUTS.md).
- Formularios y teclado, foco visible, etiquetas comprensibles, carga, error y vacío cuando apliquen; verificar diseño adaptable en web.
- Usar datos ficticios; comprobar navegación e interacciones locales. No afirmar que un permiso visual constituye autorización real.
- Build, lint y tests correctos. Registrar las pruebas efectivamente ejecutadas y sus limitaciones.
- PR incluye capturas y un Markdown por funcionalidad en `docs/cambios/<modulo>/`, según [PLANTILLA_FEATURE.md](PLANTILLA_FEATURE.md).

## Criterios adicionales — fase 2 (pendiente)
- API y permisos confirmados con backend; no asumir acceso por rol en frontend. Autenticación, validación servidor y pruebas de integración según el contrato de API vigente.
