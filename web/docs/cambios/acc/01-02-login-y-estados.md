# ACC 01, 02 y EST_01 — Bienvenida, Iniciar sesión y Estados de cuenta

## 1. Información general

- Responsable: Equipo Frontend (referencia de diseño inicial: Lander Gonzales).
- Fecha: 15 de diciembre de 2026.
- Módulo: ACC · Acceso y perfil.
- Rama: `feature/web-acc-login`.
- Estado: implementado visualmente en Fase 1 con datos ficticios y comprobado de forma interactiva en navegador (`/dev/acc`).

## 2. Objetivo

Implementar la primera entrega visual del módulo ACC con la pantalla de bienvenida (`01`), el formulario de inicio de sesión por correo electrónico o cédula (`02`), el campo de contraseña reutilizable y la presentación de estados de cuenta (`EST_01`: pendiente, rechazada, suspendida e inactiva).

## 3. Diseños implementados

| Código | Pantalla, estado o modal                                       | Estado                                                                                            |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 01     | Bienvenida                                                     | Implementada visualmente y comprobada en navegador (datos ficticios)                              |
| 02     | Iniciar sesión                                                 | Implementada visualmente y comprobada en navegador (correo o cédula, validaciones y prueba local) |
| EST_01 | Estados de cuenta (pendiente, rechazada, suspendida, inactiva) | Implementada visualmente y comprobada en navegador con acciones simuladas                         |

## 4. Cambios realizados

### Agregado

- `data/mockAcc.js` con cinco perfiles ficticios (`activo`, `pendiente`, `rechazado`, `suspendido`, `inactivo`), validación visual de correo y cédula de 10 dígitos, y simulación local de acceso.
- `styles/acc.css` con estilos adaptables (`.acc-*`) sobre variables de `shared/styles/tokens.css`.
- `components/PasswordField.jsx` con alternancia accesible para mostrar/ocultar contraseña usando `lucide-react`.
- `components/AccountStatus.jsx` para representar `EST_01` con detalles, motivo registrado y acciones simuladas.
- `pages/WelcomePage.jsx` para `01 · Bienvenida`.
- `pages/LoginPage.jsx` para `02 · Iniciar sesión`, panel de cuentas de prueba y transición a `AccountStatus` o confirmación simulada.

### Modificado

- `Module.jsx` para mantener `ModuleOverview` en `/dev/acc` y ofrecer navegación por `?vista=bienvenida`, `?vista=iniciar-sesion` y `?vista=estados`.
- `README.md` de `features/acc` para reflejar la estructura implementada.

### Eliminado

- Elemento: ninguno.
- Motivo y alternativa: se conserva íntegro el inventario de 14 referencias en `ModuleOverview`.

## 5. Archivos afectados

| Ruta desde la raíz                                  | Acción     | Descripción                                               |
| --------------------------------------------------- | ---------- | --------------------------------------------------------- |
| `web/src/features/acc/data/mockAcc.js`              | Creado     | Usuarios ficticios, validaciones y helper de prueba local |
| `web/src/features/acc/styles/acc.css`               | Creado     | Estilos locales y diseño adaptable del módulo ACC         |
| `web/src/features/acc/components/PasswordField.jsx` | Creado     | Campo de contraseña con botón mostrar/ocultar             |
| `web/src/features/acc/components/AccountStatus.jsx` | Creado     | Vista de estados `EST_01` con acciones simuladas          |
| `web/src/features/acc/pages/WelcomePage.jsx`        | Creado     | Pantalla `01 · Bienvenida`                                |
| `web/src/features/acc/pages/LoginPage.jsx`          | Creado     | Pantalla `02 · Iniciar sesión`                            |
| `web/src/features/acc/Module.jsx`                   | Modificado | Índice de catálogo y conmutador de vistas `?vista=`       |
| `web/src/features/acc/README.md`                    | Modificado | Documentación de estructura y visualización               |
| `web/docs/cambios/acc/01-02-login-y-estados.md`     | Creado     | Registro de cambios de la entrega                         |

## 6. Cambios respecto a los wireframes

| Diseño original                                             | Cambio                                                           | Justificación                                                       |
| ----------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------- |
| Navegación entre vistas dentro de `/dev/acc`                | Uso de parámetros `?vista=` en `Module.jsx`                      | Respetar la regla de no modificar `src/app/App.jsx` en esta entrega |
| Cuentas de prueba                                           | Panel lateral/inferior de autocompletado ficticio en `LoginPage` | Facilitar la comprobación visual de los 5 estados sin backend       |
| Enlaces a `04 · Crear cuenta` y `08 · Recuperar contraseña` | Avisos informativos locales al pulsarlos                         | Las vistas 04 y 08 pertenecen a entregas posteriores                |

## 7. Componentes

- Creados: `WelcomePage`, `LoginPage`, `PasswordField`, `AccountStatus`.
- Reutilizados: `ModuleOverview`, `Card`, `Button`, `Field`, `Status` (de `shared/components/`), `logo-barrio-seguro.webp` e iconos de `lucide-react`.

## 8. Interacciones visuales

- Navegación: transición entre índice (`/dev/acc`), `01 · Bienvenida`, `02 · Iniciar sesión` y `EST_01 · Estados de cuenta`.
- Formularios y botones: cambio entre **Correo electrónico** y **Cédula** (10 dígitos), validación visual por campo, alternancia de visibilidad de contraseña y botones de autocompletado de demostración.
- Modales y estados: transición a `AccountStatus` para cuentas `pendiente`, `rechazado`, `suspendido` e `inactivo`, y tarjeta de acceso confirmado simulado para cuenta `activo`.
- Datos ficticios: cinco usuarios de prueba con dominio `.invalid` y clave de demostración `Barrio2026!`.

## 9. Pruebas realizadas

| Prueba                           | Resultado real                 | Observaciones                                                                 |
| -------------------------------- | ------------------------------ | ----------------------------------------------------------------------------- |
| `npm run lint`                   | Aprobado (0 errores)           | Ejecutado en `web/` tras finalizar edición                                    |
| `node --test`                    | Aprobado (30/30; 0 fallos)     | Suite existente de `web/tests/`                                               |
| `npm run build`                  | Aprobado (Vite build)          | Compilación de producción sin errores                                         |
| Navegación visual                | Aprobado                       | Comprobado en `npm run dev` (`/dev/acc`) para `01`, `02` y `EST_01`           |
| Modales y estados                | Aprobado                       | Verificada transición y acciones simuladas en navegador con cuentas de prueba |
| Teclado, foco y diseño adaptable | Pendiente de revisión profunda | Validar tabulación y resoluciones móvil/escritorio en navegador               |

## 10. Evidencias

Comprobación visual interactiva realizada en entorno local (`http://localhost:5173/dev/acc`). Si se agregan capturas de pantalla, guardarlas en `web/docs/cambios/acc/evidencias/` y enlazarlas aquí.

## 11. Instrucciones para visualizar

- Ruta de desarrollo: `/dev/acc`
- Pantalla: usar los accesos de «Pantallas implementadas · Entrega 1» o abrir directamente `/dev/acc?vista=bienvenida`, `/dev/acc?vista=iniciar-sesion` y `/dev/acc?vista=estados&estado=pendiente`.
- Pasos de prueba:
  1. Abrir `01 · Bienvenida` y pulsar «Iniciar sesión» (o «Crear cuenta» para ver el aviso de próxima entrega).
  2. En `02 · Iniciar sesión`, alternar entre Correo electrónico y Cédula, probar envío vacío/inválido y el botón de mostrar/ocultar contraseña.
  3. Seleccionar cualquiera de las cuentas de prueba del panel lateral y pulsar «Ingresar» para visualizar la confirmación activa o cada estado `EST_01`.

## 12. Errores conocidos

- Ninguno detectado en lint, pruebas base ni build.

## 13. Pendientes

- Verificación manual detallada de foco/teclado y resoluciones adaptables (móvil/escritorio) en navegador.
- Siguientes entregas de ACC: `04 · Crear cuenta`, `05 · Validar morador`, `08 · Recuperar contraseña` y `10 · Nueva contraseña`.

## 14. Integración con backend

Pendiente para fase 2. Requerirá endpoints reales de inicio de sesión, manejo de sesión/tokens, verificación de estado de cuenta en servidor y redirección al layout correspondiente según el rol validado.
