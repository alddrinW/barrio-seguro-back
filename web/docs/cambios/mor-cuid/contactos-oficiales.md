# Contactos oficiales

## 1. Información general
- Responsable: Evelyn Valverde
- Fecha: 15 de diciembre de 2026
- Módulo: MOR-CUID
- Rama: `feature/web-mor-cuid-requests`
- Estado: interfaz visual lista para revisión. Sin commit ni push en esta entrega local.

## 2. Objetivo
Mostrar el canal de ECU 911 y el listado de servicios oficiales sin publicar números ni canales reales.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 24 | Contactos oficiales | Implementada |
| 25 | ECU 911 | Modal de indicaciones |

## 4. Cambios realizados

### Agregado
- Tarjeta de ECU 911 y listado de servicios con la etiqueta “Canal no publicado”.
- Ventana de indicaciones con enlace `tel:911` y cierre.

### Modificado
- La sección Contactos del layout del morador muestra esta pantalla.

### Eliminado
- Elemento: contenido provisional de Contactos.
- Motivo: la pantalla 24 ya está dibujada.
- Alternativa utilizada: `OfficialContactsPage`.

## 5. Archivos afectados
| Ruta del archivo | Acción | Descripción |
|---|---|---|
| `web/src/features/mor-cuid/pages/OfficialContactsPage.jsx` | Creado | Pantalla 24 |
| `web/src/features/mor-cuid/components/OfficialContactCard.jsx` | Creado | Fila de servicio |
| `web/src/features/mor-cuid/modals/EmergencyContactModal.jsx` | Creado | Indicaciones 25 |
| `web/src/features/mor-cuid/data/mockContacts.js` | Creado | Servicios de ejemplo |
| `web/src/features/mor-cuid/styles/mor-cuid.css` | Creado | Estilos compartidos del módulo |
| `web/src/features/mor-cuid/Module.jsx` | Modificado | Enlace a Contactos |
| `web/src/app/layouts/ResidentLayoutPreview.jsx` | Modificado | Integra la pantalla en Contactos |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Detalle de “Salud y apoyo social” recortado en la referencia | Se completó como “Orientación no urgente” | El recorte no mostraba el texto completo |
| Canales de contacto | Se dejan como “Canal no publicado” | En esta fase no hay números institucionales confirmados |
| Enlace a ayuda reservada ausente en el recorte | Se agregó “Pedir ayuda en privado” | El menú compartido no tiene esa sección |

## 7. Componentes

### Creados
- `OfficialContactsPage`, `OfficialContactCard` y `EmergencyContactModal`.

### Reutilizados
- `ResidentLayout`, `Button` y el diálogo de emergencia del pie, que sigue siendo el compartido.

## 8. Interacciones visuales
- Navegación: menú Contactos y enlace a ayuda privada.
- Formularios: no aplica.
- Botones: “Ver indicaciones de Emergencia” abre la ventana 25.
- Modales: indicaciones de ECU 911. El enlace llama al 911 solo si el dispositivo lo permite. La barra inferior no hace una llamada desde la aplicación.
- Estados: canal no publicado.
- Datos ficticios: instituciones públicas ya nombradas en el wireframe, sin números de personas.

## 9. Pruebas realizadas
| Prueba | Resultado |
|---|---|
| npm run lint | Sin errores |
| node --test | 36/36 en `web/` |
| npm run build | Compilación correcta |
| Navegación visual | `/dev/preview/resident/contactos` muestra la tarjeta 911 y el botón de indicaciones |
| Modales y estados | La ventana 25 queda para abrirla en la revisión manual |
| Diseño adaptable | La lista se apila bajo 760 px |

## 10. Evidencias
Revisión en `http://localhost:5173/dev/preview/resident/contactos`.

La captura para el Pull Request sigue pendiente.

## 11. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/mor-cuid`
- Pantalla: Contactos oficiales
- Pasos para probar: abrir Contactos, pulsar “Ver indicaciones de Emergencia” y cerrar la ventana.

## 12. Errores conocidos
- No aplica.

## 13. Pendientes
- Confirmar con el equipo el texto definitivo de “Salud y apoyo social”.
- Adjuntar la captura de la ventana 25.

## 14. Integración con backend
Pendiente para la siguiente fase.
