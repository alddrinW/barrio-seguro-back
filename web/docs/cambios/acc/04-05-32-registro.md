# ACC 04, 05 y 32 — Crear cuenta, Validar morador y Colaborador externo

## 1. Resumen

Implementación visual de la segunda entrega del módulo **ACC · Acceso y perfil** (`feature/web-acc-register`) utilizando datos ficticios y validaciones locales, sin conexión a backend ni endpoints reales.

## 2. Alcance implementado

- **04 · Crear cuenta (`RegisterPage.jsx`):** Registro completo de morador con nombre, cédula estricta de 10 dígitos numéricos (sin recorte silencioso ni letras), correo electrónico opcional (validado si se ingresa), teléfono ecuatoriano, sector/dirección referencial, contraseña segura con indicador/visibilidad y consentimiento de privacidad.
- **05 · Validar morador (`ResidentValidationPage.jsx`):** Validación previa de pertenencia al barrio mediante código comunitario o consulta por cédula ficticia (estados válido, vencido, agotado o pendiente de revisión).
- **32 · Registro de colaborador externo (`CollaboratorRegisterPage.jsx`):** Formulario de solicitud para personal externo o institucional (entidad/institución, cargo/rol, cédula, contacto, motivo de acceso y consentimiento).
- **Integración de catálogo y flujo (`Module.jsx`, `WelcomePage.jsx`, `LoginPage.jsx`):** Navegación por `?vista=` en `/dev/acc`, enlaces cruzados entre bienvenida, inicio de sesión, registro y estados `EST_01`, manteniendo los datos de prueba separados en bloques colapsables `<details>`.

## 3. Archivos creados y modificados

- `web/src/features/acc/pages/RegisterPage.jsx`
- `web/src/features/acc/pages/ResidentValidationPage.jsx`
- `web/src/features/acc/pages/CollaboratorRegisterPage.jsx`
- `web/src/features/acc/pages/WelcomePage.jsx`
- `web/src/features/acc/pages/LoginPage.jsx`
- `web/src/features/acc/Module.jsx`
- `web/src/features/acc/data/mockAcc.js`
- `web/src/features/acc/styles/acc.css`
- `web/src/features/acc/README.md`
- `web/tests/acc-register.test.js`
- `web/docs/cambios/acc/evidencias/04-crear-cuenta.webp`
- `web/docs/cambios/acc/evidencias/05-validar-morador.webp`
- `web/docs/cambios/acc/evidencias/32-colaborador-externo.webp`

## 4. Evidencias visuales

- Catálogo actualizado: `web/docs/cambios/acc/evidencias/acc-catalogo.webp`
- `04 · Crear cuenta`: `web/docs/cambios/acc/evidencias/04-crear-cuenta.webp`
- `05 · Validar morador`: `web/docs/cambios/acc/evidencias/05-validar-morador.webp`
- `32 · Colaborador externo`: `web/docs/cambios/acc/evidencias/32-colaborador-externo.webp`

## 5. Pruebas realizadas

| Prueba          | Resultado real             | Observaciones                                                             |
| --------------- | -------------------------- | ------------------------------------------------------------------------- |
| `npm run lint`  | Aprobado (0 errores)       | Ejecutado en `web/` tras finalizar edición                                |
| `node --test`   | Aprobado (42/42; 0 fallos) | 35 pruebas previas + 7 pruebas en `web/tests/acc-register.test.js`        |
| `npm run build` | Aprobado (Vite build)      | Compilación de producción sin errores (699 ms)                            |
