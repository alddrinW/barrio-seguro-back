# MOR-MAP 01 — Inicio del morador

## 1. Información general
- Responsable: Mateo Merchán.
- Fecha: 15 de diciembre de 2026.
- Módulo: MOR-MAP.
- Rama: `feature/web-mor-map`.
- Estado: implementado visualmente; ajuste de espacio vertical y comprobación final pendientes.

## 2. Objetivo
Facilitar el acceso a las funciones principales del morador con cuatro tarjetas grandes, iconos reconocibles y actividad reciente.

## 3. Diseños implementados
| Código | Pantalla | Estado |
|---|---|---|
| 01 | Inicio del morador | Implementada; revisión visual final pendiente |

## 4. Cambios realizados
### Agregado
- Dashboard con Nuevo aviso, Mapa del barrio, Próximos eventos y Cuidar mi hogar.
- Lista de dos actividades ficticias y nota de demostración.
- Estilos propios del módulo y acceso desde el catálogo.
### Modificado
- Vista previa del layout para mostrar el dashboard en Inicio.
- Destino provisional de Nuevo aviso con `?accion=nuevo`.
### Eliminado
- Contenido provisional de Inicio (tarjeta de integración pendiente), sustituido por el dashboard. No se eliminan referencias del inventario.

## 5. Archivos afectados
| Ruta desde la raíz | Acción | Descripción |
|---|---|---|
| `web/src/features/mor-map/pages/ResidentHomePage.jsx` | Creado | Dashboard y componentes locales |
| `web/src/features/mor-map/styles/resident-home.css` | Creado | Estilos específicos y adaptación al ancho |
| `web/src/features/mor-map/Module.jsx` | Modificado | Acceso a Inicio desde el catálogo |
| `web/src/app/layouts/ResidentLayoutPreview.jsx` | Modificado | Integración visual del dashboard y destino provisional de nuevo aviso |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Cuatro accesos en 2 × 2 | Conservados en escritorio | Claridad y facilidad de uso |
| Actividad reciente | Se conserva con datos ficticios y nota de demostración | Evitar confusión con información real |
| Barra de emergencia | Reutilización del componente compartido | Evitar duplicación |
| Pantalla de altura reducida | Ajuste compacto propuesto, pendiente de comprobar | Mantener visible la actividad reciente |

## 7. Componentes
- Creados: `ResidentHomePage`, `QuickActionCard`, `ActivityItem`.
- Reutilizados: `ResidentLayout`, `EmergencyDialog`, `ModuleOverview`, navegación mediante `getResidentPath` e iconos Lucide.

## 8. Interacciones visuales
- Nuevo aviso: destino provisional de MOR-REP con `?accion=nuevo`.
- Mapa, eventos y cuidado: rutas de desarrollo correspondientes.
- Actividad reciente: enlaces a secciones generales; no a fichas individuales todavía.
- Emergencia: simulación compartida, sin llamadas ni envíos reales.
- Datos: ficticios.

## 9. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores reportados | Terminal del responsable |
| `node --test` | 10/10; 0 fallos | Pruebas base y configuración de navegación, no del dashboard |
| `npm run build` | Exitosa; 1,98 s | Terminal del responsable |
| Revisión visual | Parcialmente satisfactoria | Cuadrantes y layout visibles; segunda actividad parcialmente cubierta por barra inferior en la captura |
| Navegación de tarjetas y catálogo | Pendiente de confirmación | Comprobar destinos |
| Modal de emergencia desde Inicio | Pendiente de confirmación en esta pantalla | Simulación únicamente |
| Teclado, foco, desplazamiento y adaptación | Pendiente | Comprobar contenido completo y distintos tamaños |

## 10. Evidencias
![MOR-MAP 01 antes del ajuste de altura](evidencias/inicio-antes-ajuste.webp)

Captura real enviada por el responsable. Incorporar una captura posterior y actualizar el estado al validar el ajuste.

## 11. Instrucciones para visualizar
Desde `web/`, ejecutar `npm run dev` y abrir `/dev/preview/resident/inicio`. También se puede ingresar por `/dev/mor-map`.

## 12. Errores conocidos
- En la captura de revisión, la segunda actividad no se visualiza completa a la altura disponible. Verificar desplazamiento y ajuste de altura antes de aprobar.

## 13. Pendientes
- Aplicar y validar el ajuste vertical; repetir lint, pruebas y compilación.
- Confirmar enlaces, navegación con teclado y acceso al contenido al desplazarse.
- Implementar mapas, filtros, fichas y estados restantes de MOR-MAP.

## 14. Integración con backend
Pendiente para fase 2. Requerirá sesión de usuario, actividad real y coordinación de rutas con MOR-REP, MOR-PART y MOR-CUID. No se implementan peticiones ni permisos reales en esta entrega.
