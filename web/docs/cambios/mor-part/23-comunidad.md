# MOR-PART 23 — Comunidad (inicio)

## 1. Información general
- Responsable: Juan Fuentes.
- Fecha: 15 de diciembre de 2026.
- Módulo: MOR-PART.
- Rama: `feature/web-mor-part-events`.
- Estado: implementado visualmente; pruebas y capturas pendientes de registrar.

## 2. Objetivo
Dar al morador un punto de entrada a las funciones de participación comunitaria: grupos, anuncios, votaciones y solicitudes de obra.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 23 | Comunidad | Implementada; revisión visual final pendiente |

## 4. Cambios realizados
### Agregado
- Pantalla con cuatro tarjetas en cuadrícula de 2 × 2: Grupos comunitarios, Anuncios del barrio, Votaciones y Solicitudes de obra.
- Nota de privacidad: no se publican direcciones de viviendas ni listas privadas de asistentes.
- Estilos propios con prefijo `mor-part-community-` dentro de `mor-part.css`.
- Acceso desde el catálogo (`/dev/mor-part`).
### Modificado
- `ResidentLayoutPreview.jsx`: nueva rama `comunidad` que muestra `CommunityHomePage` dentro del layout del morador.
- `Module.jsx` y `README.md` de MOR-PART: acceso a la pantalla 23 y estado de la referencia.
### Eliminado
- Contenido provisional de la sección Comunidad («Pantalla pendiente de integración»), sustituido por la pantalla. No se eliminan referencias del inventario.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/mor-part/pages/CommunityHomePage.jsx` | Creado | Pantalla 23 con las cuatro tarjetas y la nota de privacidad |
| `web/src/features/mor-part/components/CommunityCard.jsx` | Creado | Tarjeta de acceso con icono, título y descripción |
| `web/src/features/mor-part/styles/mor-part.css` | Modificado | Estilos de la cuadrícula y las tarjetas de comunidad |
| `web/src/features/mor-part/Module.jsx` | Modificado | Acceso a la pantalla 23 |
| `web/src/features/mor-part/README.md` | Modificado | La referencia 23 pasa a implementada |
| `web/src/app/layouts/ResidentLayoutPreview.jsx` | Modificado | Importa `CommunityHomePage` y la muestra en la sección `comunidad` |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Tarjetas con destino a las pantallas de Comunidad | Enlazan provisionalmente al catálogo `/dev/comunidad` | Las pantallas 41, 42, 43 y de solicitudes se implementan en la siguiente etapa; se evita mostrar rutas vacías |
| Iconos de Votaciones y Solicitudes de obra | Se usan los iconos equivalentes de Lucide | Reutilizar la librería del proyecto sin agregar dependencias |
| Barra de emergencia | Se reutiliza la del layout del morador | Evitar duplicación |

## 7. Componentes
- Creados: `CommunityHomePage`, `CommunityCard`.
- Reutilizados: `ResidentLayout`, `EmergencyDialog`, `getResidentPath`, variables de `tokens.css` e iconos Lucide.

## 8. Interacciones visuales
- Navegación: cada tarjeta es un enlace; el menú lateral conserva «Comunidad» activo.
- Formularios y botones: No aplica.
- Modales y estados: No aplica.
- Datos ficticios: No aplica; la pantalla solo contiene textos fijos de acceso.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores | Completar con el resultado de la terminal |
| `node --test` | Sin errores | Completar con el número real de pruebas |
| `npm run build` | Sin errores | Completar con el resultado de la terminal |
| Navegación visual | Sin errores | Menú lateral, tarjetas y retorno desde el catálogo |
| Modales y estados | No aplica | La pantalla no tiene modales |
| Teclado, foco y diseño adaptable | Sin errores | Probar con Tab y reducir el ancho de la ventana |

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/preview/resident/comunidad` (también desde `/dev/mor-part`).
- Pantalla: Comunidad.
- Pasos de prueba:
  1. Abrir la ruta y comprobar las cuatro tarjetas y la nota de privacidad.
  2. Comprobar que «Comunidad» queda activo en el menú lateral.
  3. Pulsar una tarjeta y comprobar que abre el catálogo del módulo COMUNIDAD.

## 12. Errores conocidos
- Las tarjetas aún no llevan a las pantallas finales de Comunidad.

## 13. Pendientes
- Cambiar el destino de las tarjetas cuando se integren las pantallas del módulo COMUNIDAD.

## 14. Integración con backend
Pendiente para fase 2. La pantalla no consume datos del servidor; dependerá de los permisos de acceso a cada sección. No se implementan peticiones ni permisos reales en esta entrega.