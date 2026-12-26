# COMUNIDAD 41 — Grupos comunitarios

## 1. Información general
- Responsable: Juan Fuentes.
- Fecha: 26 de diciembre de 2026.
- Módulo: COMUNIDAD.
- Rama: `feature/web-comunidad-participacion`.
- Estado: implementado visualmente; integración con el layout del morador pendiente de Mateo; capturas pendientes de agregar.

## 2. Objetivo
Permitir al morador conocer los grupos del barrio, buscarlos por nombre o temática, filtrarlos por categoría y ver su detalle sin exponer a sus integrantes.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 41 | Grupos comunitarios (búsqueda, categoría y tarjetas) | Implementada |
| 41A | Detalle de grupo (modal) | Implementada |

## 4. Cambios realizados
### Agregado
- Seis grupos ficticios en tarjetas con icono por categoría, descripción y número de integrantes.
- Búsqueda por nombre, descripción o categoría, sin distinguir tildes ni mayúsculas, y filtro de categoría.
- Modal de detalle con «Solicitar unirme», que muestra un aviso simulado.
- Variante de grupo reservado («Red de apoyo vecinal»): no muestra el número de integrantes y el botón queda como «Acceso reservado».
- Barra de pestañas de Comunidad (Grupos, Anuncios, Votaciones y Solicitudes de obra) compartida por las cuatro secciones.
- Estados de carga, vacío y error de la lista.
- Archivos comunes del módulo: `Module.jsx` con el visor de pantallas, `screens.js`, `ui.js`, `useStartedState.js` y `README.md`.
### Modificado
- `Module.jsx` y `README.md` de COMUNIDAD: ahora muestran las pantallas implementadas.
### Eliminado
No aplica.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/comunidad/pages/GroupsPage.jsx` | Creado | Pantallas 41 y 41A |
| `web/src/features/comunidad/components/GroupCard.jsx` | Creado | Tarjeta de grupo |
| `web/src/features/comunidad/components/CommunityTabs.jsx` | Creado | Pestañas de Comunidad |
| `web/src/features/comunidad/components/ListState.jsx` | Creado | Mensajes de carga, vacío y error |
| `web/src/features/comunidad/modals/GroupDetailModal.jsx` | Creado | Modal 41A |
| `web/src/features/comunidad/data/mockGroups.js` | Creado | Grupos ficticios, filtros y texto de integrantes |
| `web/src/features/comunidad/ui.js` | Creado | Clases de Tailwind del módulo |
| `web/src/features/comunidad/useStartedState.js` | Creado | Apertura diferida de modales en el visor |
| `web/src/features/comunidad/screens.js` | Creado | Pantallas para el `ScreenViewer` |
| `web/src/features/comunidad/Module.jsx` | Modificado | Visor de pantallas |
| `web/src/features/comunidad/README.md` | Modificado | Estructura y referencias |
| `web/tests/comunidad-participacion.test.js` | Creado | Pruebas de grupos, anuncios y votaciones |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Etiqueta visible «Buscar grupos» sobre el campo | El `SearchField` compartido la mantiene como etiqueta accesible y muestra «Nombre o temática» dentro del campo | Reutilizar el componente del UI Kit |
| Solo el detalle del grupo de seguridad | Se agrega la variante de grupo reservado | El diseño indica que la red de apoyo conserva el acceso reservado |
| «Solicitar unirme» sin respuesta | Muestra un aviso «(simulación)» | Dar retroalimentación sin enviar nada |
| Barra de emergencia y menú del morador | No se incluyen en la página | Los aporta el layout compartido; lo conecta Mateo |

## 7. Componentes
- Creados: `GroupsPage`, `GroupCard`, `CommunityTabs`, `ListState`, `GroupDetailModal`.
- Reutilizados: `Card`, `Button`, `IconButton`, `Modal`, `SearchField`, `Select`, `useToast`, `ScreenViewer` y `cn`.

## 8. Interacciones visuales
- Navegación: las pestañas cambian entre las secciones de Comunidad dentro del visor.
- Formularios y botones: búsqueda y categoría combinables; el icono del ojo abre el detalle.
- Modales y estados: el modal se cierra con Esc, con la X o con «Cerrar»; la lista tiene estados de carga, vacío y error.
- Datos ficticios: seis grupos sin integrantes ni solicitudes reales.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores reportados | Terminal del responsable |
| `node --test` | 85/85; 0 fallos | Incluye 17 pruebas nuevas de Comunidad |
| `npm run build` | Exitosa; 546 ms | Terminal del responsable |
| Navegación visual | Satisfactoria | Comprobada por el responsable con el visor de pantallas |
| Modales y estados | Satisfactoria | 41A abre y cierra; estados de la lista comprobados |
| Teclado, foco y diseño adaptable | REALIZADA | 

## 10. Evidencias
![Grupos comunitarios](evidencias/41-grupos.png)

![Detalle de grupo](evidencias/41a-detalle-grupo.png)

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/comunidad`.
- Pantalla: COMUNIDAD 41 y 41A.
- Pasos de prueba:
  1. Buscar «musica» y comprobar que aparece «Cultura y tradiciones».
  2. Filtrar por «Seguridad» y limpiar la búsqueda.
  3. Abrir el detalle de un grupo y pulsar «Solicitar unirme».
  4. Abrir «Red de apoyo vecinal» y comprobar «Información reservada».
  5. Cambiar el visor a Cargando, Vacío y Error.

## 12. Errores conocidos
- El `Modal` compartido cierra un `<dialog>` que se monta ya abierto cuando React está en modo estricto (desarrollo). Se evita montándolo siempre cerrado; se sugirió la corrección a Mateo.

## 13. Pendientes
- Conectar las secciones de Comunidad al layout del morador (Mateo).

## 14. Integración con backend
Pendiente para fase 2. Requerirá el listado de grupos con sus categorías, las solicitudes de ingreso y los permisos de cada grupo, incluido el acceso reservado. No se implementan peticiones ni permisos reales en esta entrega.
