# Ayuda en privado

## 1. Información general
- Responsable: Evelyn Valverde
- Fecha: 15 de diciembre de 2026
- Módulo: MOR-CUID
- Rama: `feature/web-mor-cuid-requests`
- Estado: interfaz visual lista para revisión. Sin commit ni push en esta entrega local.

## 2. Objetivo
Permitir armar, revisar y retirar en pantalla una solicitud privada de apoyo, sin publicarla y sin enviarla a un servidor.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 49 | Pedir ayuda en privado | Implementada |
| 49A | Revisar solicitud | Implementado |
| 49B | Solicitud recibida | Aviso local |
| 49C | Error de envío | Aviso de ejemplo |
| 49D | Retirar permiso | Implementado |

## 4. Cambios realizados

### Agregado
- Formulario de tipo de ayuda, medio de contacto, horario y permiso.
- Ventana de revisión, avisos de recibida y de error, y ventana para retirar el permiso.

### Modificado
- El flujo de Cuidar mi hogar enlaza esta pantalla porque el menú compartido no tiene “Ayuda reservada”.

### Eliminado
- Elemento: no aplica.
- Motivo: no había una pantalla previa que reemplazar dentro del módulo.
- Alternativa utilizada: no aplica.

## 5. Archivos afectados
| Ruta del archivo | Acción | Descripción |
|---|---|---|
| `web/src/features/mor-cuid/pages/PrivateHelpPage.jsx` | Creado | Pantalla 49 |
| `web/src/features/mor-cuid/modals/ReviewHelpModal.jsx` | Creado | Revisión 49A y ejemplo de error |
| `web/src/features/mor-cuid/modals/RevokeHelpPermissionModal.jsx` | Creado | Retiro 49D |
| `web/src/features/mor-cuid/data/mockHelpRequests.js` | Creado | Opciones ficticias |
| `web/src/features/mor-cuid/data/helpFormat.js` | Creado | Validación de la solicitud |
| `web/src/features/mor-cuid/components/NoticeBanner.jsx` | Creado | Avisos 49B y 49C |
| `web/src/features/mor-cuid/styles/mor-cuid.css` | Creado | Estilos compartidos del módulo |
| `web/src/features/mor-cuid/Module.jsx` | Modificado | Enlace a la pantalla |
| `web/tests/mor-cuid-watch.test.js` | Creado | Cubre también la validación de ayuda |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Ayuda reservada como ítem del menú lateral | Se abre desde Cuidar mi hogar, Contactos y el catálogo | El menú compartido no incluye esa sección y no se duplicó |
| Error de envío como estado propio | Botón “Ver error de envío” dentro de la revisión | No hay servidor que falle. El aviso se puede mostrar a propósito |
| Ir a Emergencia | Reutiliza el diálogo compartido de emergencia | Evita un segundo modal global |

## 7. Componentes

### Creados
- `PrivateHelpPage`, `ReviewHelpModal` y `RevokeHelpPermissionModal`.

### Reutilizados
- `ConsentField`, `NoticeBanner`, `Button`, `EmergencyDialog` y `ResidentLayout`.

## 8. Interacciones visuales
- Navegación: Revisar solicitud, Volver a editar, Salir a Inicio, Ir a Emergencia y Volver a Cuidar mi hogar.
- Formularios: tipo, medio, horario opcional y permiso. No abre la revisión si falta el medio o el permiso.
- Botones: Enviar deja un aviso de solicitud recibida y habilita Retirar permiso.
- Modales: revisión y retiro de permiso.
- Estados: recibida, error de ejemplo y permiso retirado.
- Datos ficticios: la solicitud no sale del navegador.

## 9. Pruebas realizadas
| Prueba | Resultado |
|---|---|
| npm run lint | Sin errores |
| node --test | 36/36 en `web/` |
| npm run build | Compilación correcta |
| Navegación visual | `/dev/preview/resident/cuidado?vista=ayuda` muestra el formulario del wireframe |
| Modales y estados | Los botones de revisión, emergencia, inicio y retorno están presentes. Falta pulsarlos en una pasada manual |
| Diseño adaptable | Los campos pasan a una columna bajo 760 px |

## 10. Evidencias
Revisión en `http://localhost:5173/dev/preview/resident/cuidado?vista=ayuda`.

La captura para el Pull Request sigue pendiente. En la revisión se vio “Apoyo social o acompañamiento”, el medio “Elige un medio” y los tres botones del wireframe.

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/mor-cuid`
- Pantalla: Ayuda en privado
- Pasos para probar:
  1. Abrir la pantalla desde el catálogo o desde “Pedir ayuda en privado”.
  2. Elegir un medio, marcar el permiso y pulsar Revisar solicitud.
  3. Enviar para ver el aviso de recibida, o “Ver error de envío” para el estado de fallo.
  4. Después de enviarla, retirar el permiso.

## 12. Errores conocidos
- El error de envío es una demostración. No representa un fallo real del servidor.

## 13. Pendientes
- Adjuntar capturas de 49A, 49B, 49C y 49D.
- Confirmar con Mateo si “Ayuda reservada” debe entrar al menú compartido.

## 14. Integración con backend
Pendiente para la siguiente fase.
