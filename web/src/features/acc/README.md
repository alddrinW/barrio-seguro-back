# ACC · Acceso y perfil
Responsable inicial (diseño): Lander Gonzales.
Rama de primera entrega: `feature/web-acc-login`.

## Alcance actual (Fase 1 · visual)
Primera entrega visual del módulo ACC dentro de `/dev/acc`, usando únicamente datos ficticios (`data/mockAcc.js`) y estado local en React. No se realizan llamadas a backend ni autenticación efectiva.

## Implementación de esta entrega
- `Module.jsx`: índice temporal de desarrollo con acceso al inventario (`ModuleOverview`) y navegación por parámetros de consulta (`?vista=bienvenida`, `?vista=iniciar-sesion`, `?vista=estados`) hacia las pantallas implementadas.
- `pages/WelcomePage.jsx`: pantalla `01 · Bienvenida` simplificada con presentación de Barrio Seguro y navegación hacia `02 · Iniciar sesión` o aviso de `04 · Crear cuenta`.
- `pages/LoginPage.jsx`: pantalla `02 · Iniciar sesión` centrada en el flujo principal con selector de **Correo electrónico** o **Cédula**, validaciones visuales, mostrar/ocultar contraseña, enlace simulado hacia **Inicio del morador** (`/dev/preview/resident/inicio` vía `getResidentPath('inicio')`) al autenticar una cuenta activa, transición a `AccountStatus` para cuentas no habilitadas y un panel secundario colapsable (`<details>`) de cuentas de prueba.
- `components/PasswordField.jsx`: campo de contraseña reutilizable con botón para mostrar/ocultar clave y mensajes de validación accesible.
- `components/AccountStatus.jsx`: componente visual `EST_01` simplificado para estados `pendiente`, `rechazado`, `suspendido` e `inactivo` con acciones simuladas.
- `data/mockAcc.js`: usuarios ficticios por estado, normalización de cédula (`normalizeCedula`, `sanitizeCedulaInput`, `normalizeIdentifier`), validación visual y autenticación simulada.
- `styles/acc.css`: estilos propios con prefijo `.acc-*` basados en `shared/styles/tokens.css`.

## Vistas de referencia (inventario completo)
- 01 · Bienvenida (vista) — implementada en `pages/WelcomePage.jsx`
- 02 · Iniciar sesión (vista) — implementada en `pages/LoginPage.jsx`
- 04 · Crear cuenta (vista) — pendiente
- 05 · Validar morador (vista) — pendiente
- 08 · Recuperar contraseña (vista) — pendiente
- 10 · Nueva contraseña (vista) — pendiente
- 12 · Mi perfil (vista) — pendiente
- 13 · Editar perfil (vista) — pendiente
- 14 · Cambiar contraseña (vista) — pendiente
- 26 · Mi familia (vista) — pendiente
- 27 · Invitación comunitaria (vista) — pendiente
- 31 · Acceso restringido (vista) — pendiente
- 32 · Registro de colaborador externo (vista) — pendiente
- 33 · Traspaso de presidencia (vista) — pendiente

## Visualización
Desde `web/`, ejecutar `npm run dev` y abrir `/dev/acc`:
- `/dev/acc`: índice e inventario del módulo.
- `/dev/acc?vista=bienvenida`: pantalla `01 · Bienvenida`.
- `/dev/acc?vista=iniciar-sesion`: pantalla `02 · Iniciar sesión`.
- `/dev/acc?vista=estados&estado=pendiente`: vista previa directa de `EST_01` (`pendiente`, `rechazado`, `suspendido`, `inactivo`).

## Pruebas
Desde `web/`:
- `npm run lint`
- `node --test` (incluye `tests/acc-auth.test.js` con 5 pruebas unitarias de ACC sobre normalización/validación de cédula, correo, contraseña y flujos simulados)
- `npm run build`

## Documentación
Consultar [documentación de cambios](../../../docs/cambios/acc/01-02-login-y-estados.md).
