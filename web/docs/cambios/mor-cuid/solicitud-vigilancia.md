# Solicitud de vigilancia

## 1. Información general
- Responsable: Evelyn Valverde
- Fecha: 15 de diciembre de 2026
- Módulo: MOR-CUID
- Rama: `feature/web-mor-cuid-requests`
- Estado: interfaz visual lista para revisión. Sin commit ni push en esta entrega local.

## 2. Objetivo
Recorrer en pantalla el cuidado del hogar: ver los registros de ejemplo, registrar una ausencia, revisar quién puede verla y abrir el seguimiento privado.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 19 | Cuidar mi hogar | Implementada |
| 20 | Registrar ausencia | Implementada |
| 20A | Calendario | Implementado |
| 21 | Solicitar vigilancia | Implementada |
| 21A | Elegir contacto | Implementado |
| 21B | Solicitud enviada | Aviso en el seguimiento |
| 22 | Seguimiento privado | Implementada |
| 22A | Gestionar acceso | Implementado |
| 22B | Retirar acceso | Implementado |
| 22C | Detalle de visita | Implementado |
| 22D | Historial finalizado | Estado de CV-014 |

## 4. Cambios realizados

### Agregado
- Listado de registros de ejemplo, formulario de ausencia, revisión de vigilancia y seguimiento con historial.
- Calendario, alta de contacto de confianza, gestión de acceso, retiro de acceso y detalle de visita.
- Aviso de solicitud enviada reutilizando una notificación local, sin un archivo por cada estado.

### Modificado
- `Module.jsx` ahora enlaza las pantallas dentro del layout del morador.
- La vista previa de Cuidar mi hogar muestra este flujo.

### Eliminado
- Elemento: tarjeta provisional de “pantalla pendiente” en Cuidar mi hogar.
- Motivo: ya existe la interfaz del flujo.
- Alternativa utilizada: páginas del módulo dentro del layout compartido.

## 5. Archivos afectados
| Ruta del archivo | Acción | Descripción |
|---|---|---|
| `web/src/features/mor-cuid/pages/HomeCarePage.jsx` | Creado | Pantalla 19 |
| `web/src/features/mor-cuid/pages/RegisterAbsencePage.jsx` | Creado | Pantalla 20 |
| `web/src/features/mor-cuid/pages/RequestWatchPage.jsx` | Creado | Pantalla 21 |
| `web/src/features/mor-cuid/pages/PrivateTrackingPage.jsx` | Creado | Pantallas 22 y 22D |
| `web/src/features/mor-cuid/components/AbsenceForm.jsx` | Creado | Formulario de ausencia |
| `web/src/features/mor-cuid/components/WatchRequestCard.jsx` | Creado | Fila de registro |
| `web/src/features/mor-cuid/components/TrustedContactSelector.jsx` | Creado | Personas con permiso |
| `web/src/features/mor-cuid/components/WatchTimeline.jsx` | Creado | Historial |
| `web/src/features/mor-cuid/components/ConsentField.jsx` | Creado | Casilla de permiso |
| `web/src/features/mor-cuid/components/CuidModal.jsx` | Creado | Base de las ventanas |
| `web/src/features/mor-cuid/components/NoticeBanner.jsx` | Creado | Avisos de éxito y error |
| `web/src/features/mor-cuid/modals/CalendarModal.jsx` | Creado | Calendario 20A |
| `web/src/features/mor-cuid/modals/TrustedContactModal.jsx` | Creado | Contacto 21A |
| `web/src/features/mor-cuid/modals/ManageAccessModal.jsx` | Creado | Acceso 22A |
| `web/src/features/mor-cuid/modals/RevokeAccessModal.jsx` | Creado | Retiro 22B |
| `web/src/features/mor-cuid/modals/InspectionDetailModal.jsx` | Creado | Visita 22C |
| `web/src/features/mor-cuid/data/mockWatchRequests.js` | Creado | Registros ficticios |
| `web/src/features/mor-cuid/data/watchFormat.js` | Creado | Fechas y validación |
| `web/src/features/mor-cuid/styles/mor-cuid.css` | Creado | Estilos del módulo |
| `web/src/features/mor-cuid/MorCuidExperience.jsx` | Creado | Navegación local del flujo |
| `web/src/features/mor-cuid/Module.jsx` | Modificado | Accesos del catálogo |
| `web/src/app/layouts/ResidentLayoutPreview.jsx` | Modificado | Muestra el flujo en Cuidar mi hogar |
| `web/tests/mor-cuid-watch.test.js` | Creado | Pruebas de fechas, validación y estados |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Menú con Ayuda reservada y Emergencia dentro del lateral | Se reutiliza el menú compartido del morador | Uniformidad con MOR-MAP. La ayuda se abre desde un enlace de la pantalla |
| Encabezado “Morador / Cuidado comunitario” | El encabezado compartido muestra “Cuidar mi hogar”, alertas y el perfil de ejemplo | El layout ya está integrado y no se duplica otro menú |
| Botones inferiores de registrar ausencia no visibles en el recorte | Se agregaron Continuar y Cancelar | Hacen falta para pasar a la revisión y para volver |
| CV-014 solo muestra la etiqueta Finalizada | La fila completa abre el historial | Así se puede ver el estado 22D |
| Barra de emergencia al pie | Se mantiene la barra compartida | Evita una segunda barra |

## 7. Componentes

### Creados
- Páginas de hogar, ausencia, vigilancia y seguimiento.
- Formulario, tarjeta de registro, selector de personas, historial y ventanas del flujo.

### Reutilizados
- `ResidentLayout`, `Button`, `Field`, `Card`, `Status`, `Empty` y los iconos de Lucide.

## 8. Interacciones visuales
- Navegación: Registrar una ausencia, Continuar, Editar datos, Ver seguimiento y el menú Cuidar mi hogar.
- Formularios: nombre, dirección de ejemplo, fechas, teléfonos y permiso. No deja continuar si falta un dato, si el regreso es anterior o si las notas mencionan llaves o códigos.
- Botones: enviar deja el registro nuevo en revisión dentro de la misma pantalla.
- Modales: calendario, contacto de confianza, gestionar acceso, retirar acceso y detalle de visita.
- Estados: En revisión, Finalizada, solicitud enviada e historial con visita de ejemplo.
- Datos ficticios: CV-015, CV-014, Ana Torres y Lucía Vega. Nada se envía ni se publica.

## 9. Pruebas realizadas
| Prueba | Resultado |
|---|---|
| npm run lint | Sin errores |
| node --test | 36/36 en `web/` |
| npm run build | Compilación correcta |
| Navegación visual | Hogar, ausencia, vigilancia y seguimiento finalizado se abrieron en el layout del morador |
| Modales y estados | Los controles están en las pantallas. El recorrido de abrir cada ventana queda para la revisión manual |
| Diseño adaptable | El formulario pasa a una columna bajo 760 px. En escritorio se vio el layout de dos columnas |

## 10. Evidencias
Revisión en `http://localhost:5173/dev/preview/resident/cuidado`.

La captura completa para el Pull Request sigue pendiente. En la revisión local se vieron el listado, el formulario con fechas 10/12/2026 y 17/12/2026, la revisión de vigilancia y el historial de CV-014 con la visita de ejemplo.

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/mor-cuid` y `/dev/preview/resident/cuidado`
- Pantalla: Cuidar mi hogar
- Pasos para probar:
  1. Abrir Cuidar mi hogar.
  2. Registrar una ausencia, elegir fechas en el calendario y continuar.
  3. Marcar a Lucía Vega o añadir un contacto, marcar el permiso y enviar.
  4. Revisar el aviso y el historial. En CV-014, abrir la visita y gestionar el acceso.

## 12. Errores conocidos
- Al desplazarse, la barra de emergencia puede tapar por un momento los botones inferiores. Al llegar al final de la página quedan debajo del contenido.
- Si se sale de Cuidar mi hogar o se recarga el navegador, el registro nuevo vuelve a los ejemplos iniciales.

## 13. Pendientes
- Adjuntar capturas de cada pantalla y modal en el Pull Request.
- Recorrer con teclado todas las ventanas antes de pedir la revisión.
- Coordinar con Mateo el ajuste definitivo del encabezado compartido.

## 14. Integración con backend
Pendiente para la siguiente fase.
