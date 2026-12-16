# ADM-SEG · Gestión de usuarios y permisos

## 1. Información general
- Responsable: Víctor Montaño
- Fecha: 2026-12-15
- Módulo: ADM-SEG
- Rama: feature/web-adm-seg-usuarios
- Estado: Implementado con datos ficticios

## 2. Objetivo
Implementar visualmente la gestión de usuarios, roles y permisos, y la edición de usuario y acceso.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 14 | Gestión de usuarios | Implementado |
| 15 | Roles y permisos | Implementado |
| 32 | Editar usuario y acceso | Implementado |

## 4. Cambios realizados

### Agregado
- Tabla de usuarios con búsqueda y filtro por estado.
- Acciones para editar usuarios.
- Vista de roles con detalle lateral de permisos.
- Formulario visual de edición de rol y estado.
- Datos ficticios de usuarios y roles.

### Modificado
- El módulo ADM-SEG incluye enlaces directos a las tres vistas.
- El layout administrativo reconoce las secciones usuarios y roles.

### Eliminado
- Elemento: No aplica.
- Motivo: No aplica.
- Alternativa utilizada: No aplica.

## 5. Archivos afectados
| Ruta del archivo | Acción | Descripción |
|---|---|---|
| web/src/features/adm-seg/pages/UsersManagementPage.jsx | Creado | Pantalla ADM-SEG 14 |
| web/src/features/adm-seg/pages/RolesPermissionsPage.jsx | Creado | Pantalla ADM-SEG 15 |
| web/src/features/adm-seg/pages/EditUserAccessPage.jsx | Creado | Pantalla ADM-SEG 32 |
| web/src/features/adm-seg/data/mockUsers.js | Creado | Datos ficticios |
| web/src/features/adm-seg/Module.jsx | Modificado | Enlaces a pantallas |
| web/src/app/layouts/AdminLayoutPreview.jsx | Modificado | Integración de vistas |
| web/src/shared/components/Feedback.jsx | Modificado | Permite estilos adicionales en estados |
| web/docs/cambios/adm-seg/usuarios.md | Creado | Documentación de la feature |

## 6. Cambios respecto a los wireframes
| Diseño original | Cambio | Justificación |
|---|---|---|
| Edición 32 | Se implementó mediante el parámetro `usuario` dentro de Usuarios | Reutiliza navegación administrativa existente |
| Roles y permisos | Se utiliza una lista y detalle lateral adaptable | Mantiene claridad en escritorio y dispositivos estrechos |

## 7. Componentes

### Creados
- UsersManagementPage
- RolesPermissionsPage
- EditUserAccessPage
- Datos mockUsers

### Reutilizados
- AdminLayout
- Card
- Status
- buttonStyles

## 8. Interacciones visuales
- Navegación: enlaces desde el módulo ADM-SEG y el rol Superadministrador.
- Formularios: búsqueda, filtro de estado, rol y estado de cuenta.
- Botones: nuevo usuario, editar, guardar cambios y editar permisos.
- Estados: activo, pendiente y suspendido.
- Datos ficticios: usuarios, roles, permisos y sectores.

## 9. Pruebas realizadas
| Prueba | Resultado |
|---|---|
| npm run lint | Correcto |
| node --test | Correcto: 35 pruebas aprobadas |
| npm run build | Correcto |
| Navegación visual | Pendiente de capturas finales |
| Diseño adaptable | Verificable en escritorio y móvil |

## 10. Evidencias
Pendiente adjuntar capturas finales.

## 11. Instrucciones para visualizar
- Usuarios: http://127.0.0.1:5173/dev/preview/admin/superadmin/usuarios
- Roles: http://127.0.0.1:5173/dev/preview/admin/superadmin/roles
- Edición: http://127.0.0.1:5173/dev/preview/admin/superadmin/usuarios?usuario=USR-2401

## 12. Errores conocidos
- Los cambios no persisten.
- No existe integración con autenticación ni backend.

## 13. Pendientes
- Capturas finales.
- Integración de endpoints.

## 14. Integración con backend
Pendiente para la siguiente fase.
