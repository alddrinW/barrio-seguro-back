# ACC · Acceso y perfil

Responsable inicial (diseño): Lander Gonzales.
Ramas de entrega: `feature/web-acc-login` y `feature/web-acc-register`.

## Alcance actual (Fases 1 y 2 · visual)

Entrega visual del módulo ACC dentro de `/dev/acc`, usando únicamente datos ficticios (`data/mockAcc.js`) y estado local en React. No se realizan llamadas a backend ni autenticación efectiva.

## Implementación de las entregas

- `Module.jsx`: índice temporal de desarrollo con acceso al inventario (`ModuleOverview`) y navegación por parámetros de consulta (`?vista=...`) hacia todas las pantallas implementadas.
- `pages/WelcomePage.jsx`: pantalla `01 · Bienvenida` simplificada con presentación de Barrio Seguro y navegación directa hacia `02 · Iniciar sesión`, `04 · Crear cuenta`, `05 · Validar morador` y `32 · Registro de colaborador externo`.
- `pages/LoginPage.jsx`: pantalla `02 · Iniciar sesión` centrada en el flujo principal con selector de **Correo electrónico** o **Cédula**, validaciones visuales, mostrar/ocultar contraseña, enlace simulado hacia **Inicio del morador** (`/dev/preview/resident/inicio` vía `getResidentPath('inicio')`) al autenticar una cuenta activa, transición a `AccountStatus` para cuentas no habilitadas y un panel secundario colapsable (`<details>`) de cuentas de prueba.
- `pages/RegisterPage.jsx`: pantalla `04 · Crear cuenta` para moradores con validación de cédula de 10 dígitos, correo, teléfono ecuatoriano, sector, contraseña segura y consentimiento de privacidad.
- `pages/ResidentValidationPage.jsx`: pantalla `05 · Validar morador` mediante código comunitario o consulta por cédula ficticia con estados de verificación.
- `pages/CollaboratorRegisterPage.jsx`: pantalla `32 · Registro de colaborador externo` para personal externo o institucional con validación de entidad, cargo, motivo de acceso y consentimiento.
- `components/PasswordField.jsx`: campo de contraseña reutilizable con botón para mostrar/ocultar clave y mensajes de validación accesible.
- `components/AccountStatus.jsx`: componente visual `EST_01` simplificado para estados `pendiente`, `rechazado`, `suspendido` e `inactivo` con acciones simuladas.
- `data/mockAcc.js`: usuarios y códigos ficticios por estado, normalización de cédula y teléfono (`normalizeCedula`, `sanitizeCedulaInput`, `normalizeIdentifier`), validación visual y simulación local de flujos.
- `styles/acc.css`: estilos propios con prefijo `.acc-*` basados en `shared/styles/tokens.css`.

## Vistas de referencia (inventario completo)

- 01 · Bienvenida (vista) — implementada en `pages/WelcomePage.jsx`
- 02 · Iniciar sesión (vista) — implementada en `pages/LoginPage.jsx`
- 04 · Crear cuenta (vista) — implementada en `pages/RegisterPage.jsx`
- 05 · Validar morador (vista) — implementada en `pages/ResidentValidationPage.jsx`
- 08 · Recuperar contraseña (vista) — pendiente
- 10 · Nueva contraseña (vista) — pendiente
- 12 · Mi perfil (vista) — pendiente
- 13 · Editar perfil (vista) — pendiente
- 14 · Cambiar contraseña (vista) — pendiente
- 26 · Mi familia (vista) — pendiente
- 27 · Invitación comunitaria (vista) — pendiente
- 31 · Acceso restringido (vista) — pendiente
- 32 · Registro de colaborador externo (vista) — implementada en `pages/CollaboratorRegisterPage.jsx`
- 33 · Traspaso de presidencia (vista) — pendiente

## Visualización

Desde `web/`, ejecutar `npm run dev` y abrir `/dev/acc`:

- `/dev/acc`: índice e inventario del módulo.
- `/dev/acc?vista=bienvenida`: pantalla `01 · Bienvenida`.
- `/dev/acc?vista=iniciar-sesion`: pantalla `02 · Iniciar sesión`.
- `/dev/acc?vista=registro`: pantalla `04 · Crear cuenta`.
- `/dev/acc?vista=validar-morador`: pantalla `05 · Validar morador`.
- `/dev/acc?vista=colaborador`: pantalla `32 · Registro de colaborador externo`.
- `/dev/acc?vista=estados&estado=pendiente`: vista previa directa de `EST_01` (`pendiente`, `rechazado`, `suspendido`, `inactivo`).

## Pruebas

Desde `web/`:

- `npm run lint`
- `node --test` (incluye `tests/acc-auth.test.js` y `tests/acc-register.test.js` con 10 pruebas unitarias de ACC sobre normalización/validación de cédula, teléfono, correo, contraseña y flujos simulados)
- `npm run build`

## Documentación

- [Entrega 1 · Login y estados (`01-02-login-y-estados.md`)](../../../docs/cambios/acc/01-02-login-y-estados.md)
- [Entrega 2 · Registro, validación y colaborador (`04-05-32-registro.md`)](../../../docs/cambios/acc/04-05-32-registro.md)
