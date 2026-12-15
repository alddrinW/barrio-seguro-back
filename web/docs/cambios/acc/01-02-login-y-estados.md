# ACC 01, 02 y EST_01 — Bienvenida, Iniciar sesión y Estados de cuenta

## 1. Información general
- Responsable: Equipo Frontend (referencia de diseño inicial: Lander Gonzales).
- Fecha: 15 de diciembre de 2026.
- Módulo: ACC · Acceso y perfil.
- Rama: `feature/web-acc-login`.
- Estado: implementado visualmente en Fase 1 con datos ficticios, pruebas unitarias y evidencias capturadas en entorno local.

## 2. Objetivo
Implementar la primera entrega visual del módulo ACC con la pantalla de bienvenida (`01`), el formulario de inicio de sesión por correo electrónico o cédula (`02`) conectado de forma simulada hacia Inicio del morador (`/dev/preview/resident/inicio`), el campo de contraseña reutilizable y la presentación simplificada de estados de cuenta (`EST_01`: pendiente, rechazada, suspendida e inactiva).

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 01 | Bienvenida | Implementada visualmente (diseño simplificado, datos ficticios) |
| 02 | Iniciar sesión | Implementada visualmente (correo o cédula, validaciones, enlace simulado a Inicio del morador y cuentas de prueba colapsables) |
| EST_01 | Estados de cuenta (pendiente, rechazada, suspendida, inactiva) | Implementada visualmente (versión directa con acciones simuladas) |

## 4. Cambios realizados
### Agregado
- `data/mockAcc.js` con cinco perfiles ficticios (`activo`, `pendiente`, `rechazado`, `suspendido`, `inactivo`), funciones `normalizeCedula`, `sanitizeCedulaInput` y `normalizeIdentifier` para limpiar espacios, guiones y caracteres no numéricos, validación visual consistente y simulación local de acceso.
- `styles/acc.css` con estilos adaptables (`.acc-*`) sobre variables de `shared/styles/tokens.css`.
- `components/PasswordField.jsx` con alternancia accesible para mostrar/ocultar contraseña usando `lucide-react`.
- `components/AccountStatus.jsx` simplificado para representar `EST_01` con motivo registrado y acción simulada directa.
- `pages/WelcomePage.jsx` para `01 · Bienvenida`.
- `pages/LoginPage.jsx` para `02 · Iniciar sesión`, selector de Correo/Cédula, transición simulada a Inicio del morador (`getResidentPath('inicio')`), transición a `AccountStatus` y panel secundario colapsable (`<details>`) para cuentas de prueba.
- `web/tests/acc-auth.test.js` con 5 pruebas unitarias de normalización de cédula, validación de formularios y flujos de estado/acceso simulado.
- Evidencias visuales reales en `web/docs/cambios/acc/evidencias/`.
### Modificado
- `Module.jsx` para mantener `ModuleOverview` en `/dev/acc` y ofrecer navegación por `?vista=bienvenida`, `?vista=iniciar-sesion` y `?vista=estados`.
- `README.md` de `features/acc` para documentar la estructura, pruebas y visualización.
### Eliminado
- Tarjeta secundaria de beneficios en `01 · Bienvenida`, columna lateral fija de cuentas de prueba en `02 · Iniciar sesión` y rejilla extensa de metadatos en `AccountStatus` para evitar sobrecarga visual y alinear las vistas con los diseños finales.
- Motivo y alternativa: las cuentas de prueba permanecen disponibles en un desplegable colapsable apartado del flujo principal. Se conserva íntegro el inventario de 14 referencias en `ModuleOverview`.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/acc/data/mockAcc.js` | Modificado | Usuarios ficticios, normalización de cédula, validaciones y simulación local |
| `web/src/features/acc/styles/acc.css` | Modificado | Estilos simplificados, contenedor colapsable de pruebas y diseño adaptable |
| `web/src/features/acc/components/PasswordField.jsx` | Creado | Campo de contraseña con botón mostrar/ocultar |
| `web/src/features/acc/components/AccountStatus.jsx` | Modificado | Vista simplificada de estados `EST_01` con acciones simuladas |
| `web/src/features/acc/pages/WelcomePage.jsx` | Modificado | Pantalla `01 · Bienvenida` simplificada |
| `web/src/features/acc/pages/LoginPage.jsx` | Modificado | Pantalla `02 · Iniciar sesión`, enlace a Inicio del morador y cuentas de prueba colapsables |
| `web/src/features/acc/Module.jsx` | Modificado | Índice de catálogo y conmutador de vistas `?vista=` |
| `web/src/features/acc/README.md` | Modificado | Documentación de estructura, pruebas y visualización |
| `web/tests/acc-auth.test.js` | Creado | Pruebas unitarias de normalización, validación y flujos de ACC |
| `web/docs/cambios/acc/01-02-login-y-estados.md` | Modificado | Registro actualizado de cambios, pruebas y evidencias |
| `web/docs/cambios/acc/evidencias/*.webp` | Creado | Capturas reales de catálogo, bienvenida, iniciar sesión y estado pendiente |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Navegación entre vistas dentro de `/dev/acc` | Uso de parámetros `?vista=` en `Module.jsx` | Respetar la regla de no modificar `src/app/App.jsx` |
| Cuentas de prueba | Panel `<details>` colapsable debajo del formulario principal | Permitir pruebas rápidas de los 5 estados sin mezclar ruido en el flujo normal |
| Enlaces a `04 · Crear cuenta` y `08 · Recuperar contraseña` | Avisos informativos locales al pulsarlos | Las vistas 04 y 08 pertenecen a entregas posteriores |
| Acceso exitoso | Tarjeta de confirmación simulada con enlace directo a `/dev/preview/resident/inicio` | Conectar con `MOR-MAP 01 · Inicio` sin simular sesión persistente ni tocar backend |

## 7. Componentes
- Creados: `WelcomePage`, `LoginPage`, `PasswordField`, `AccountStatus`.
- Reutilizados: `ModuleOverview`, `Card`, `Button`, `Field`, `Status` (de `shared/components/`), `getResidentPath` (`app/navigation/residentNavigation.js`), `logo-barrio-seguro.webp` e iconos de `lucide-react`.

## 8. Interacciones visuales
- Navegación: transición entre índice (`/dev/acc`), `01 · Bienvenida`, `02 · Iniciar sesión`, `EST_01 · Estados de cuenta` y enlace a `/dev/preview/resident/inicio` tras login activo simulado.
- Formularios y botones: cambio entre **Correo electrónico** y **Cédula** (limpieza automática de separadores y caracteres no numéricos hasta 10 dígitos, manteniendo compatibilidad al pegar cédulas formateadas), validación visual por campo y alternancia de visibilidad de contraseña.
- Modales y estados: transición a `AccountStatus` para cuentas `pendiente`, `rechazado`, `suspendido` e `inactivo`, y confirmación simulada para cuenta `activo`.
- Datos ficticios: cinco usuarios de prueba con dominio `.invalid` y clave de demostración `Barrio2026!`.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Aprobado (0 errores) | Ejecutado en `web/` tras finalizar edición |
| `node --test` | Aprobado (35/35; 0 fallos) | 30 pruebas base/MOR-MAP/navegación + 5 pruebas nuevas en `web/tests/acc-auth.test.js` |
| `npm run build` | Aprobado (Vite build) | Compilación de producción sin errores |
| Captura visual en navegador (`http://localhost:5173`) | Aprobado | 4 capturas verificadas en `evidencias/` (`1280x860`) |
| Navegación manual interactiva completa y teclado | Pendiente de revisión humana en PR | Comprobar tabulación y estados interactivos en navegador |

## 10. Evidencias
![Índice del módulo ACC](evidencias/acc-catalogo.webp)

![ACC 01 · Bienvenida](evidencias/01-bienvenida.webp)

![ACC 02 · Iniciar sesión](evidencias/02-iniciar-sesion.webp)

![ACC EST_01 · Estado pendiente](evidencias/est-01-pendiente.webp)

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/acc`
- Pantalla: usar los accesos de «Pantallas implementadas · Entrega 1» o abrir directamente `/dev/acc?vista=bienvenida`, `/dev/acc?vista=iniciar-sesion` y `/dev/acc?vista=estados&estado=pendiente`.
- Pasos de prueba:
  1. Abrir `01 · Bienvenida` y pulsar «Iniciar sesión».
  2. En `02 · Iniciar sesión`, alternar entre Correo electrónico y Cédula (incluyendo pegado con guiones o espacios como `1104-567 890`), probar envío inválido y el botón de mostrar/ocultar contraseña.
  3. Desplegar «Cuentas de prueba para demostración» debajo de la tarjeta principal para cargar un perfil activo (muestra el enlace a Inicio del morador `/dev/preview/resident/inicio`) o uno de los estados `EST_01`.

## 12. Errores conocidos
- Ninguno detectado en lint, pruebas unitarias (`35/35`) ni compilación.

## 13. Pendientes
- Siguientes entregas de ACC: `04 · Crear cuenta`, `05 · Validar morador`, `08 · Recuperar contraseña` y `10 · Nueva contraseña`.

## 14. Integración con backend
Pendiente para fase 2. Requerirá endpoints reales de inicio de sesión, manejo de sesión/tokens, verificación de estado de cuenta en servidor y redirección efectiva al layout correspondiente según el rol validado.
