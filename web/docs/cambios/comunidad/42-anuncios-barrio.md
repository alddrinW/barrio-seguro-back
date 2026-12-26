# COMUNIDAD 42 — Anuncios del barrio

## 1. Información general
- Responsable: Juan Fuentes.
- Fecha: 26 de diciembre de 2026.
- Módulo: COMUNIDAD.
- Rama: `feature/web-comunidad-participacion`.
- Estado: implementado visualmente; integración con el layout del morador pendiente de Mateo; capturas pendientes de agregar.

## 2. Objetivo
Mostrar al morador los comunicados de la directiva y de los comités del barrio, con el anuncio destacado a la vista.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 42 | Anuncios del barrio | Implementada |

## 4. Cambios realizados
### Agregado
- Lista de cuatro anuncios ficticios con título, texto, fecha, autor y, cuando aplica, fecha de vencimiento.
- Etiqueta «Destacado» con icono para el primer anuncio, que además usa un icono con fondo ámbar.
- Barra de pestañas de Comunidad con «Anuncios» activa.
- Estados de carga, vacío y error de la lista.
- Nota «Datos de demostración. No se publican anuncios reales.»
### Modificado
No aplica.
### Eliminado
No aplica.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/comunidad/pages/NoticesPage.jsx` | Creado | Pantalla 42 |
| `web/src/features/comunidad/components/NoticeCard.jsx` | Creado | Tarjeta de anuncio |
| `web/src/features/comunidad/data/mockNotices.js` | Creado | Anuncios ficticios y texto de fecha y vencimiento |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Etiqueta «Destacado» solo con texto | Se agrega un icono de estrella | El estado no debe depender solo del color |
| Pantalla sin estados de carga, vacío o error | Se agregan los tres | Criterio de aceptación del proyecto |
| Fechas como «4 dic» y «Vence 5 dic» | Se conservan tal como en el diseño, como datos de demostración | Mantener la correspondencia con Figma |

## 7. Componentes
- Creados: `NoticesPage`, `NoticeCard`.
- Reutilizados: `Card`, `Status`, `CommunityTabs`, `ListState`.

## 8. Interacciones visuales
- Navegación: las pestañas llevan a las demás secciones de Comunidad dentro del visor.
- Formularios y botones: No aplica; la pantalla es de solo lectura.
- Modales y estados: estados de carga, vacío y error de la lista.
- Datos ficticios: cuatro anuncios del diseño; no se publican anuncios reales.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores reportados | Terminal del responsable |
| `node --test` | 85/85; 0 fallos | Incluye la prueba de anuncios |
| `npm run build` | Exitosa; 546 ms | Terminal del responsable |
| Navegación visual | Satisfactoria | Comprobada por el responsable con el visor de pantallas |
| Modales y estados | Satisfactoria | Estados de carga, vacío y error comprobados |
| Teclado, foco y diseño adaptable | REALIZADA |

## 10. Evidencias

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/comunidad`.
- Pantalla: COMUNIDAD 42.
- Pasos de prueba:
  1. Abrir la pantalla 42 y comprobar que el primer anuncio sale como «Destacado».
  2. Comprobar que solo los dos primeros muestran fecha de vencimiento.
  3. Cambiar el visor a Cargando, Vacío y Error.

## 12. Errores conocidos
- Ninguno registrado.

## 13. Pendientes
- Conectar la sección al layout del morador (Mateo).

## 14. Integración con backend
Pendiente para fase 2. Requerirá el listado de anuncios del barrio con vigencia y destacado, publicados por la directiva. No se implementan peticiones ni permisos reales en esta entrega.
