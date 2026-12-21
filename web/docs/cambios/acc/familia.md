# ACC 26 y 27 — Unidad familiar e Invitación comunitaria

## 1. Información general

- Responsable: Lander Santiago González Guamán
- Fecha: 2026-12-21
- Módulo: ACC · Acceso y perfil
- Rama: `feature/web-acc-family`
- Estado: Listo para revisión / PR

## 2. Objetivo

Implementar el bloque visual de **Unidad familiar** (`26`) e **Invitación comunitaria** (`27`) en ACC. La entrega usa exclusivamente datos ficticios locales, validaciones de interfaz y estado en memoria; no consume, modifica ni simula credenciales, tokens o endpoints reales.

## 3. Diseños implementados

| Código | Pantalla o modal | Estado |
| --- | --- | --- |
| 26 | Unidad familiar | Implementada: integrantes, resumen del hogar y acciones visuales |
| 26M | Agregar familiar | Implementado: modal con validación local, confirmación y cierre por botón, Escape u overlay |
| 27 | Invitación comunitaria | Implementada: código/enlace y estados válida, pendiente, expirada e inválida |

## 4. Cambios realizados

### Agregado

- `FamilyPage.jsx`, con listado de integrantes, resumen de unidad y adición local de familiares.
- `InvitationPage.jsx`, con validación visual de invitaciones comunitarias y escenarios ficticios cargables.
- `FamilyMemberCard.jsx`, tarjeta reutilizable de integrante familiar.
- `AddFamilyMemberModal.jsx`, modal accesible de alta visual.
- Datos y funciones puras de familia e invitaciones en `mockAcc.js`.
- `web/tests/acc-family.test.js` y tres evidencias WebP de 1280px.

### Modificado

- `Module.jsx`: rutas `?vista=familia` y `?vista=invitacion`, pestañas de navegación y entradas de catálogo ACC.
- `acc.css`: estilos responsivos para las pantallas, tarjetas, resultados y modal del bloque.

### Eliminado

- No se eliminaron componentes ni comportamientos existentes.
- Se eliminaron los scripts y archivos temporales usados exclusivamente para generar capturas antes de cerrar la entrega.

## 5. Archivos afectados

| Ruta | Acción | Descripción |
| --- | --- | --- |
| `web/src/features/acc/pages/FamilyPage.jsx` | Creado | Pantalla ACC 26 de unidad familiar |
| `web/src/features/acc/pages/InvitationPage.jsx` | Creado | Pantalla ACC 27 de invitación comunitaria |
| `web/src/features/acc/components/FamilyMemberCard.jsx` | Creado | Tarjeta reutilizable para integrante del hogar |
| `web/src/features/acc/modals/AddFamilyMemberModal.jsx` | Creado | Modal visual para agregar familiar |
| `web/src/features/acc/data/mockAcc.js` | Modificado | Mock de familia/invitaciones y validaciones puras locales |
| `web/src/features/acc/Module.jsx` | Modificado | Registro de vistas, tabs y catálogo ACC |
| `web/src/features/acc/styles/acc.css` | Modificado | Estilos de ACC 26, ACC 27 y modal |
| `web/tests/acc-family.test.js` | Creado | Pruebas unitarias de datos y validaciones |
| `web/docs/cambios/acc/evidencias/26-unidad-familiar.webp` | Creado | Evidencia de ACC 26 a 1280px |
| `web/docs/cambios/acc/evidencias/27-invitacion-comunitaria.webp` | Creado | Evidencia de ACC 27 a 1280px |
| `web/docs/cambios/acc/evidencias/add-family-member-modal.webp` | Creado | Evidencia del modal a 1280px |
| `web/docs/cambios/acc/familia.md` | Creado | Documento obligatorio de la entrega |

## 6. Cambios respecto a los wireframes

| Diseño original | Ajuste realizado | Justificación |
| --- | --- | --- |
| Flujo con persistencia de familia | Alta y listado en estado local de React | Alcance estrictamente visual, sin backend ni endpoints |
| Enlace externo de invitación | Campo unificado de código/enlace con escenarios de prueba | Permite revisar todos los estados sin tokens ni URL reales |
| Ruta dedicada por pantalla | `?vista=familia` y `?vista=invitacion` dentro de `Module.jsx` | Conserva el patrón de navegación existente del módulo ACC |

## 7. Componentes

### Creados

- `FamilyMemberCard`
- `AddFamilyMemberModal`
- `FamilyPage`
- `InvitationPage`

### Reutilizados

- `Card`, `Button`, `Field`, `Status` y `buttonStyles` de `web/src/shared/components/`.
- Navegación basada en `useSearchParams` y estructura de preview de `Module.jsx`.
- Tokens, estilos de alertas, formularios y adaptabilidad ya presentes en `acc.css`.

## 8. Interacciones visuales

- **Familia:** el botón **Agregar familiar** abre el modal; los campos nombre y parentesco son obligatorios; cédula, teléfono y correo se validan solo si se ingresan.
- **Modal:** cierre por botón **Cancelar**, icono de cerrar, clic sobre el overlay o tecla **Escape**. Al guardar correctamente, el integrante se incorpora al listado local y se muestra confirmación visual.
- **Tarjetas:** el botón **Acciones** comunica una acción de demostración sin realizar cambios remotos.
- **Invitación:** se puede ingresar un código o cargar escenarios ficticios. El resultado muestra estado válido, pendiente, expirado o inválido, junto con sector, vigencia y usos cuando aplica.
- **Seguridad de alcance:** no se envían formularios, ni se emiten tokens, ni se llama a servicios HTTP reales.

## 9. Pruebas realizadas

| Prueba | Resultado real | Observaciones |
| --- | --- | --- |
| `npm run lint` | Aprobado, 0 errores | Ejecutado en `web/` |
| `node --test` | Aprobado, 51/51 | Incluye 3 pruebas nuevas en `acc-family.test.js` |
| `npm run build` | Aprobado | Vite compiló 2353 módulos sin errores |
| Navegación visual | Verificada | `/dev/acc?vista=familia` y `/dev/acc?vista=invitacion` renderizan sin fallback de página no disponible |
| Modal y estados | Verificados visualmente | Captura del modal y escenarios de estados con datos ficticios |
| Diseño adaptable | Cubierto por CSS | Reglas específicas para una columna bajo 640px; comprobación interactiva móvil queda para revisión de PR |

## 10. Evidencias

- ![ACC 26 · Unidad familiar](evidencias/26-unidad-familiar.webp)
- ![ACC 27 · Invitación comunitaria](evidencias/27-invitacion-comunitaria.webp)
- ![Modal · Agregar familiar](evidencias/add-family-member-modal.webp)

## 11. Instrucciones para visualizar

1. Desde `web/`, ejecutar `npm run dev`.
2. Abrir `http://localhost:5173/dev/acc`.
3. Seleccionar **ACC 26 · Unidad familiar** o abrir `http://localhost:5173/dev/acc?vista=familia`.
4. Pulsar **Agregar familiar** para validar campos y cierre del modal. Para una evidencia directa del modal puede usarse `http://localhost:5173/dev/acc?vista=familia&modal=agregar`.
5. Abrir `http://localhost:5173/dev/acc?vista=invitacion`; probar `INV-JIPIRO-FAM-01`, `INV-PENDING-01`, `INV-EXPIRED-01`, `INV-INVALID-01` o un valor distinto.

## 12. Errores conocidos

- No se detectaron errores en lint, pruebas unitarias ni build.
- La acción **Acciones** de cada familiar es deliberadamente informativa: no contiene edición o eliminación real porque el alcance es solo visual.

## 13. Pendientes

- Validación manual completa en dispositivos móviles durante la revisión de PR.
- Definir reglas de autorización, edición y desvinculación de familiares cuando exista contrato de backend.
- Definir la navegación posterior de una invitación válida en el flujo real de registro.

## 14. Integración con backend pendiente

Pendiente para la siguiente fase: obtener y persistir unidad familiar, crear/editar/desvincular integrantes, validar invitaciones contra el servicio autorizado, procesar enlaces firmados y manejar expiración/uso de cupos. Esta entrega no incluye endpoints, autenticación, tokens, secretos ni datos personales reales.