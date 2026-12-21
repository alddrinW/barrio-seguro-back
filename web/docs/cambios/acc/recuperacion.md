# ACC 08 y 10 — Recuperación de contraseña y Nueva contraseña

## 1. Información general

- Responsable: Lander Santiago González Guamán
- Fecha: 2026-12-20
- Módulo: ACC Acceso y perfil
- Rama: `feature/web-acc-recovery`
- Estado: Listo para revisión / PR

## 2. Objetivo

Implementar visualmente el flujo de recuperación de contraseña del módulo **ACC · Acceso y perfil** (`08 · Recuperar contraseña` y `10 · Nueva contraseña`, incluyendo el estado `EST_02` de enlace expirado o inválido) utilizando datos ficticios y validaciones locales sin conexión a backend ni endpoints reales.

## 3. Diseños implementados

| Código | Pantalla, estado o modal                            | Estado                                                                     |
| ------ | --------------------------------------------------- | -------------------------------------------------------------------------- |
| 08     | Recuperar contraseña                                | Implementada visualmente (correo o cédula estricta y código simulado)      |
| 10     | Nueva contraseña                                    | Implementada visualmente (regla de seguridad, coincidencia y confirmación) |
| EST_02 | Enlace o código de recuperación expirado / inválido | Implementado visualmente dentro de `ResetPasswordPage.jsx`                 |

## 4. Cambios realizados

### Agregado

- Pantalla `ForgotPasswordPage.jsx` (`08 · Recuperar contraseña`) con selector de acceso (**Correo electrónico** o **Cédula**), validaciones estrictas de formato, estados de error/confirmación simulada y bloque colapsable `<details>` de perfiles ficticios.
- Pantalla `ResetPasswordPage.jsx` (`10 · Nueva contraseña`) reutilizando `PasswordField.jsx`, validando regla de seguridad (`8` a `128` caracteres, mayúscula y número), coincidencia de contraseñas, estado de éxito y estado `EST_02` de enlace expirado o inválido.
- Funciones puras en `mockAcc.js`: `validateRecoveryRequest`, `submitMockRecoveryRequest`, `validateResetPasswordFields` y `submitMockPasswordReset` (junto con `DEMO_RECOVERY_TOKEN`, `DEMO_EXPIRED_RECOVERY_TOKEN` y `RECOVERY_LINK_STATES`).
- Pruebas unitarias en `web/tests/acc-recovery.test.js` (3 bloques de pruebas).
- Documentación de cambios en `web/docs/cambios/acc/recuperacion.md` y capturas en `web/docs/cambios/acc/evidencias/`.

### Modificado

- `LoginPage.jsx`: enlace `¿Olvidaste tu contraseña?` conectado hacia `08 · Recuperar contraseña` (`onGoRecover` o `?vista=recuperar`).
- `Module.jsx`: registro de `08 · Recuperar contraseña` y `10 · Nueva contraseña` en el catálogo `/dev/acc` y navegación mediante `?vista=recuperar` y `?vista=nueva-contrasena` conservando `ModuleOverview`.

### Eliminado

- Elemento: mensaje provisional de vista pendiente al pulsar `¿Olvidaste tu contraseña?` en `LoginPage.jsx`.
- Motivo: flujo de recuperación ya disponible.
- Alternativa utilizada: navegación directa hacia la pantalla `08 · Recuperar contraseña` (`ForgotPasswordPage.jsx`).

## 5. Archivos afectados

| Ruta                                                           | Acción     | Descripción                                                                |
| -------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------- |
| `web/src/features/acc/pages/ForgotPasswordPage.jsx`            | Creado     | Pantalla `08 · Recuperar contraseña`                                       |
| `web/src/features/acc/pages/ResetPasswordPage.jsx`             | Creado     | Pantalla `10 · Nueva contraseña` y estado `EST_02`                         |
| `web/src/features/acc/data/mockAcc.js`                         | Modificado | Funciones puras de validación y simulación de recuperación                 |
| `web/src/features/acc/pages/LoginPage.jsx`                     | Modificado | Conexión del enlace de recuperación hacia `08 · Recuperar contraseña`      |
| `web/src/features/acc/Module.jsx`                              | Modificado | Registro de vistas `08` y `10` en `/dev/acc`                               |
| `web/tests/acc-recovery.test.js`                               | Creado     | Pruebas unitarias de recuperación, cédula estricta, nueva clave y `EST_02` |
| `web/docs/cambios/acc/recuperacion.md`                         | Creado     | Documentación oficial de 14 secciones de la entrega                        |
| `web/docs/cambios/acc/evidencias/08-recuperar-contrasena.webp` | Creado     | Evidencia visual de `08 · Recuperar contraseña` (1280px)                   |
| `web/docs/cambios/acc/evidencias/10-nueva-contrasena.webp`     | Creado     | Evidencia visual de `10 · Nueva contraseña` (1280px)                       |
| `web/docs/cambios/acc/evidencias/est-02-enlace-expirado.webp`  | Creado     | Evidencia visual del estado `EST_02` (1280px)                              |

## 6. Cambios respecto a los wireframes

| Diseño original                          | Cambio                                                                                | Justificación                                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Navegación mediante rutas independientes | Parámetros de consulta `?vista=recuperar` y `?vista=nueva-contrasena` en `Module.jsx` | Respetar la restricción de no modificar `src/app/App.jsx` en esta entrega                 |
| Envío de correo con enlace               | Código simulado visible en pantalla (`REC-JIP-2026`) y bloque `<details>` de pruebas  | Permitir probar la transición completa `08 → 10` y el estado `EST_02` sin SMTP ni backend |

## 7. Componentes

### Creados

- `ForgotPasswordPage` (`web/src/features/acc/pages/ForgotPasswordPage.jsx`)
- `ResetPasswordPage` (`web/src/features/acc/pages/ResetPasswordPage.jsx`)

### Reutilizados

- `PasswordField` (`web/src/features/acc/components/PasswordField.jsx`)
- `Card`, `Button`, `buttonStyles`, `Field`, `Status` (`web/src/shared/components/`)
- Iconos de `lucide-react` y estilos de `tailwind.css` y `acc.css`

## 8. Interacciones visuales

- Navegación: acceso desde `02 · Iniciar sesión` (`¿Olvidaste tu contraseña?`) o desde `/dev/acc` hacia `?vista=recuperar` y `?vista=nueva-contrasena`, con retorno a `02 · Iniciar sesión`.
- Formularios: selector entre Correo electrónico y Cédula (validación estricta de 10 dígitos sin letras ni recorte silencioso) en `08`; código de recuperación, nueva contraseña y confirmación con alternancia visible/oculta en `10`.
- Botones: `Solicitar recuperación`, `Continuar a Nueva contraseña`, `Guardar nueva contraseña`, `Solicitar nuevo enlace` y `Ir a Iniciar sesión` estilizados con `Button` / `buttonStyles()`.
- Modales: No aplica.
- Estados: confirmación simulada con destino enmascarado (`******7890` para cédula), errores por campo (`role="alert"`), actualización exitosa de contraseña y estado `EST_02` de enlace expirado/inválido.
- Datos ficticios: perfiles de `MOCK_ACC_USERS`, código válido `REC-JIP-2026` y código expirado `REC-EXPIRADO-01`.

## 9. Pruebas realizadas

| Prueba            | Resultado real                      | Observaciones                                                                                                                                                               |
| ----------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`    | Aprobado (0 errores)                | Ejecutado en `web/` tras finalizar edición (`eslint .`)                                                                                                                     |
| `node --test`     | Aprobado (45/45; 0 fallos)          | 42 pruebas previas + 3 pruebas en `web/tests/acc-recovery.test.js`                                                                                                          |
| `npm run build`   | Aprobado (Vite build)               | Compilación de producción sin errores (`2346` módulos)                                                                                                                      |
| Navegación visual | Verificado parcialmente             | Renderizado verificado en Chrome (`1280px`) para `/dev/acc?vista=recuperar` y `/dev/acc?vista=nueva-contrasena`; recorrido interactivo completo pendiente de revisión en PR |
| Modales y estados | Verificado por pruebas unitarias    | Estados de validación, éxito y `EST_02` cubiertos en `acc-recovery.test.js`; verificación interactiva manual pendiente en navegador                                         |
| Diseño adaptable  | Verificado en escritorio (`1280px`) | Usa reglas responsivas existentes de `acc.css` y `tailwind.css`; comprobación manual en viewport móvil pendiente                                                            |

## 10. Evidencias

Capturas reales obtenidas en Chrome headless (1280px) sin datos sensibles:

- `![ACC 08 · Recuperar contraseña](evidencias/08-recuperar-contrasena.webp)`
- `![ACC 10 · Nueva contraseña](evidencias/10-nueva-contrasena.webp)`
- `![ACC EST_02 · Enlace expirado](evidencias/est-02-enlace-expirado.webp)`

## 11. Instrucciones para visualizar

- Ruta de desarrollo: `http://localhost:5173/dev/acc`
- Pantallas:
  - `http://localhost:5173/dev/acc?vista=recuperar` (`08 · Recuperar contraseña`)
  - `http://localhost:5173/dev/acc?vista=nueva-contrasena` (`10 · Nueva contraseña`)
- Pasos de prueba:
  1. En `web/`, ejecutar `npm run dev` y abrir `http://localhost:5173/dev/acc`.
  2. Ingresar a **ACC 08 · Recuperar contraseña** (o desde **ACC 02 · Iniciar sesión** pulsando `¿Olvidaste tu contraseña?`).
  3. Probar validaciones de correo y cédula estricta (incluyendo rechazo de letras y de más o menos de 10 dígitos), luego cargar una cuenta ficticia desde el panel colapsable inferior y pulsar **Solicitar recuperación**.
  4. Pulsar **Continuar a Nueva contraseña**, probar la regla de contraseña segura (`8`–`128` caracteres, mayúscula y número) y confirmación, o probar el escenario `EST_02` con el botón **Simular enlace expirado (`EST_02`)** / código `REC-EXPIRADO-01`.

## 12. Errores conocidos

- Ninguno detectado en `npm run lint`, `node --test` ni `npm run build`.

## 13. Pendientes

- Completar la comprobación interactiva en viewport móvil durante la revisión del PR.

## 14. Integración con backend

Pendiente para la siguiente fase.
