# ACC 31, 33 y EST_03 — Acceso restringido y Traspaso de presidencia

## 1. Información general

- Responsable: Lander Santiago González Guamán
- Fecha: 2026-12-21
- Módulo: ACC · Acceso y perfil
- Rama: `feature/web-acc-presidency`
- Estado: listo para revisión

## 2. Objetivo

Completar el bloque final visual de ACC mediante la respuesta de acceso restringido (`31`), el flujo local de traspaso de presidencia (`33`) y su confirmación explícita (`EST_03`), sin consumir backend, emitir tokens ni usar endpoints reales.

## 3. Diseños implementados

| Código | Vista                                 | Estado                                                                                            |
| ------ | ------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 31     | Acceso restringido                    | Implementada: rol actual, permiso requerido, motivo, acción sugerida y retorno                    |
| 33     | Traspaso de presidencia               | Implementada: resumen del cargo, residente ficticio, motivo/acta, condiciones y apertura de modal |
| EST_03 | Confirmación y resultado del traspaso | Implementado: doble confirmación, validación visual, resultado local y cierre accesible           |

## 4. Cambios realizados

### Agregado

- `RestrictedAccessPage.jsx` para la pantalla ACC 31.
- `PresidencyTransferPage.jsx` para la pantalla ACC 33.
- `TransferPresidencyModal.jsx` para el flujo visual `EST_03`.
- Datos, validaciones puras y simulación local de traspaso en `mockAcc.js`.
- Pruebas unitarias del bloque en `web/tests/acc-presidency.test.js`.
- Cuatro evidencias WebP de 1280px.

### Modificado

- `Module.jsx` con rutas, pestañas, catálogo y previsualización directa del modal.
- `acc.css` con estilos de acceso restringido, presidencia, modal y reglas adaptables.

### Eliminado

- No se eliminaron componentes ni funcionalidades existentes.
- Los recursos temporales usados para capturas se eliminan al finalizar la generación de evidencias.

## 5. Archivos afectados

| Ruta                                                             | Acción     | Descripción                                                            |
| ---------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------- |
| `web/src/features/acc/pages/RestrictedAccessPage.jsx`            | Creado     | Pantalla ACC 31 de permiso denegado                                    |
| `web/src/features/acc/pages/PresidencyTransferPage.jsx`          | Creado     | Pantalla ACC 33 de traspaso local                                      |
| `web/src/features/acc/modals/TransferPresidencyModal.jsx`        | Creado     | Modal de confirmación EST_03                                           |
| `web/src/features/acc/data/mockAcc.js`                           | Modificado | Datos y funciones puras ficticias de presidencia/restricciones         |
| `web/src/features/acc/Module.jsx`                                | Modificado | Rutas `restringido` y `presidencia`, tabs, catálogo y preview de modal |
| `web/src/features/acc/styles/acc.css`                            | Modificado | Estilos responsivos del bloque                                         |
| `web/tests/acc-presidency.test.js`                               | Creado     | Pruebas de datos, validación y confirmación local                      |
| `web/docs/cambios/acc/evidencias/31-acceso-restringido.webp`     | Creado     | Evidencia ACC 31 a 1280px                                              |
| `web/docs/cambios/acc/evidencias/33-traspaso-presidencia.webp`   | Creado     | Evidencia ACC 33 a 1280px                                              |
| `web/docs/cambios/acc/evidencias/transfer-presidency-modal.webp` | Creado     | Evidencia del modal a 1280px                                           |
| `web/docs/cambios/acc/evidencias/est-03.webp`                    | Creado     | Evidencia del estado confirmado EST_03 a 1280px                        |
| `web/docs/cambios/acc/presidencia.md`                            | Creado     | Documento de entrega                                                   |

## 6. Cambios respecto a los wireframes

| Diseño esperado                       | Ajuste aplicado                                      | Justificación                                                     |
| ------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| Autorización basada en sesión y roles | Datos estáticos de rol y permiso                     | El alcance solicitado es solo visual, sin tokens ni backend       |
| Traspaso persistente con acta digital | Motivo/acta ficticia y actualización en estado React | Permite revisar el comportamiento sin mutar datos institucionales |
| Notificaciones y bitácora remotas     | Mensaje `EST_03` e historial únicamente local        | Evita endpoints, notificaciones y almacenamiento reales           |

## 7. Componentes

### Creados

- `RestrictedAccessPage`
- `PresidencyTransferPage`
- `TransferPresidencyModal`

### Reutilizados

- `Card`, `Button`, `Status`, iconos de `lucide-react` y los estilos de overlay/modal existentes.
- El patrón de rutas con `useSearchParams` de `Module.jsx`.
- Alertas, controles de formulario y reglas adaptables de `styles/acc.css`.

## 8. Interacciones visuales

- **ACC 31:** explica la restricción con rol actual, permiso requerido, motivo y botón de retorno.
- **ACC 33:** permite elegir un residente ficticio verificado, editar el motivo/acta local y revisar condiciones antes de abrir el modal.
- **EST_03:** exige marcar una confirmación explícita; al confirmarla actualiza solo el estado React de la pantalla y muestra un resultado local.
- **Cierre del modal:** botón Cancelar, icono de cierre, clic en overlay, Escape o botón Cerrar después del resultado.
- **Estados previos:** `EST_01` ya conserva pendiente, rechazada, suspendida e inactiva; `EST_02` ya conserva enlace expirado/inválido, sin cambios en esta entrega.

## 9. Pruebas realizadas

| Prueba            | Resultado           | Observaciones                                                             |
| ----------------- | ------------------- | ------------------------------------------------------------------------- |
| `npm run lint`    | Aprobado, 0 errores | Ejecutado en `web/` tras finalizar el bloque                              |
| `node --test`     | Aprobado, 55/55     | Incluye 4 pruebas nuevas en `acc-presidency.test.js`                      |
| `npm run build`   | Aprobado            | Vite compiló 2356 módulos sin errores                                     |
| Navegación visual | Verificada          | Rutas ACC 31/33, modal y resultado EST_03 capturados a viewport de 1280px |

## 10. Evidencias

- ![ACC 31 · Acceso restringido](evidencias/31-acceso-restringido.webp)
- ![ACC 33 · Traspaso de presidencia](evidencias/33-traspaso-presidencia.webp)
- ![Modal · Traspaso de presidencia](evidencias/transfer-presidency-modal.webp)
- ![EST_03 · Traspaso confirmado](evidencias/est-03.webp)

## 11. Instrucciones para visualizar

1. Desde `web/`, ejecutar `npm run dev`.
2. Abrir `http://localhost:5173/dev/acc?vista=restringido` para ACC 31.
3. Abrir `http://localhost:5173/dev/acc?vista=presidencia` para ACC 33.
4. Usar **Revisar y confirmar traspaso**, marcar la confirmación y seleccionar **Confirmar traspaso visual**.
5. Para abrir directamente el modal, usar `http://localhost:5173/dev/acc?vista=presidencia&modal=confirmar`.

## 12. Errores conocidos

- No hay persistencia entre recargas: el traspaso y el historial son intencionalmente locales.
- La autorización representada en ACC 31 es estática y no corresponde a una sesión real.

## 13. Pendientes

- Revisión manual adicional en dispositivos móviles durante la revisión del PR.
- Definir texto legal final, adjunto de acta y políticas de notificación con el equipo funcional.
- Conectar el historial visual con la bitácora institucional cuando exista el contrato frontend autorizado.

## 14. Integración con backend pendiente

Una fase posterior deberá obtener permisos y cargo desde una sesión autorizada, listar residentes verificables del sector, validar el acta, ejecutar la transferencia atómica, registrar auditoría/historial y distribuir notificaciones. Esta entrega no invoca endpoints, no manipula tokens, no usa secretos y no persiste información real.
