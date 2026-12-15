# Flujo de trabajo — Barrio Seguro Web

## Alcance actual: fase 1 (interfaces)
Programar únicamente interfaces React, navegación, formularios, estados, modales e interacciones locales con datos ficticios. Los ajustes de UX/UI se realizan directamente en desarrollo y se documentan. La API, autenticación, permisos efectivos y lógica de negocio quedan para la fase 2. No realizar llamadas, alertas ni registros reales.

## Flujo de trabajo
Se trabaja con commits directos sobre `develop-web`, sin ramas de funcionalidad ni Pull Requests. Commits pequeños y frecuentes, cada uno con una sola intención.
1. Antes de empezar, con el árbol de trabajo limpio: `git fetch origin`, `git switch develop-web`, `git pull --ff-only origin develop-web`. Si el pull no es fast-forward, ver el paso 6.
2. Trabajar exclusivamente en las carpetas autorizadas dentro de `web/`.
3. Desde `web/`, ejecutar `npm ci` al instalar o actualizar dependencias, `npm run dev` para visualizar, `npm run lint`, `node --test` y `npm run build` para verificar. No ejecutar las pruebas desde la raíz: incluyen backend. Si se tocó documentación, ejecutar también `node scripts/check-docs-links.mjs`.
4. Desde la raíz revisar `git status`, `git diff --stat` y `git diff`. Añadir rutas específicas con `git add -- <ruta>`; no usar `git add .` ni `git add -A`. Revisar `git diff --cached --name-status` para confirmar que solo entra lo previsto.
5. Crear el commit con un mensaje en español y en formato convencional: `tipo(alcance): descripción` en presente. Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`. Alcance: el módulo o área (por ejemplo `mor-map`, `shared`, `layouts`). Ejemplo: `feat(mor-map): agregar filtros del mapa`. Un cambio de dependencias o de configuración global va en su propio commit.
6. Antes de subir, volver a ejecutar `git fetch origin`. Si `origin/develop-web` tiene commits nuevos, integrarlos con `git pull --rebase origin develop-web` y, si hay conflictos que no se entiendan, coordinar con el líder. Repetir lint, tests y build en `web/` y subir con `git push origin develop-web`.
7. No realizar push directo a `main` ni `develop`, ni integrar directamente a `develop-movil`. Los cambios de `develop-web` hacia `develop` los coordina el líder.
8. Coordinar rutas globales, tokens y servicios comunes con el líder; no duplicar dependencias ni alterar `backend/`, Dockerfile o .dockerignore. Integrar periódicamente los avances de backend desde la rama acordada con su equipo; nunca reemplazar la historia con force push.
9. Como no hay revisión previa, la revisión es posterior: cada integrante revisa los commits nuevos de `develop-web` al hacer pull y avisa de cualquier problema para corregirlo con un commit nuevo (`git revert` si hace falta). No reescribir commits ya subidos.

## Organización
- `src/features/<modulo>/`: `pages/`, `components/`, `modals/` y `data/` cuando se necesiten (el estilo va en utilidades de Tailwind; las clases repetidas del módulo, en un `ui.js`); conservar `Module.jsx` como entrada de desarrollo y actualizar `README.md` si cambia la organización.
- `src/app/`: rutas y layouts a cargo de Mateo. `src/shared/components/` y `src/shared/styles/`: coordinar con Juan Campana y Mateo.
- ADM-PART: Aidan trabaja en `groups/`, `polls/` e `infrastructure/`; Juan Fuentes en `events/`. El `Module.jsx` común se coordina con Mateo.
- No instalar dependencias sin autorización, no modificar el cliente API en fase 1, ni subir `.env`, credenciales, datos reales, `node_modules/`, `dist/` o ZIP temporales.
- No usar `git push --force`, `git push --force-with-lease` ni `git reset --hard` para solucionar conflictos. No reescribir commits ya subidos (`git commit --amend`, `rebase` de commits publicados).

## Criterios de aceptación por módulo — fase 1
- Correspondencia con Figma e inventario; preservar flujos, estados y modales. Justificar modificaciones o eliminaciones de UI.
- Reutilizar layouts y componentes, sin duplicar menús ni estilos globales. Consultar [GUIA_LAYOUTS.md](GUIA_LAYOUTS.md).
- Formularios y teclado, foco visible, etiquetas comprensibles, carga, error y vacío cuando apliquen; verificar diseño adaptable en web.
- Usar datos ficticios; comprobar navegación e interacciones locales. No afirmar que un permiso visual constituye autorización real.
- Build, lint y tests correctos. Registrar las pruebas efectivamente ejecutadas y sus limitaciones.
- Cada funcionalidad se documenta en un Markdown en `docs/cambios/<modulo>/`, según [PLANTILLA_FEATURE.md](PLANTILLA_FEATURE.md), con capturas cuando aplique. Va en el mismo commit o en uno inmediato.

## Criterios adicionales — fase 2 (pendiente)
- API y permisos confirmados con backend; no asumir acceso por rol en frontend. Autenticación, validación servidor y pruebas de integración según el contrato de API vigente.
