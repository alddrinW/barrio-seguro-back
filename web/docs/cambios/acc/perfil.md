# ACC 12, 13 y 14 — Perfil, Edición y Cambio de Contraseña

## 1. Información general

- Responsable: Lander Santiago González Guamán
- Fecha: 2026-12-21
- Módulo: ACC
- Rama: feature/web-acc-profile
- Estado: Listo para revisión / PR

## 2. Objetivo

Implementar y cablear las vistas visuales de perfil de usuario del módulo ACC (12 · Perfil, 13 · Editar perfil y 14 · Cambiar contraseña) en el entorno de desarrollo, evitando el fallback de "Página no disponible" y conservando intactas las pantallas previas.

## 3. Diseños implementados

| Código | Pantalla, estado o modal | Estado       |
| ------ | ------------------------ | ------------ |
| 12     | Perfil y cuenta          | Implementada |
| 13     | Editar perfil            | Implementada |
| 14     | Cambiar contraseña       | Implementada |

## 4. Cambios realizados

### Agregado

- Pantallas `ProfilePage.jsx` (ACC 12), `EditProfilePage.jsx` (ACC 13) y `ChangePasswordPage.jsx` (ACC 14).
- Suite de pruebas unitarias `web/tests/acc-profile.test.js` (3/3 pruebas del feature aprobadas).
- Capturas de evidencia en 1280px (`12-perfil.webp`, `13-editar-perfil.webp` y `14-cambiar-contrasena.webp`) y documentación `web/docs/cambios/acc/perfil.md`.

### Modificado

- Enrutamiento interno en `web/src/features/acc/Module.jsx` para resolver `perfil`, `editar-perfil` y `cambiar-contrasena` antes del fallback general.
- Datos ficticios en `web/src/features/acc/data/mockAcc.js` para alimentar las vistas de perfil, edición y cambio de clave.

### Eliminado

- Elemento: Archivos temporales de automatización (`chrome/`, `temp-module.txt` y residuos de ejecución).
- Motivo: Limpieza del árbol de trabajo para dejar únicamente los archivos legítimos del feature.
- Alternativa utilizada: Conservación de los 10 archivos del feature (`Module.jsx`, `mockAcc.js`, 3 páginas, prueba unitaria, `perfil.md` y 3 capturas `.webp`).

## 5. Archivos afectados

| Ruta del archivo                                           | Acción     | Descripción                                                               |
| ---------------------------------------------------------- | ---------- | ------------------------------------------------------------------------- |
| web/src/features/acc/pages/ProfilePage.jsx                 | Creado     | Vista ACC 12 con resumen de cuenta y estado de verificación               |
| web/src/features/acc/pages/EditProfilePage.jsx             | Creado     | Vista ACC 13 con cédula en solo lectura y campos editables                |
| web/src/features/acc/pages/ChangePasswordPage.jsx          | Creado     | Vista ACC 14 con validación de clave y toggles de visibilidad             |
| web/tests/acc-profile.test.js                              | Creado     | Pruebas unitarias de las vistas de perfil de ACC                          |
| web/docs/cambios/acc/perfil.md                             | Creado     | Documentación obligatoria de 14 secciones del feature                     |
| web/docs/cambios/acc/evidencias/12-perfil.webp             | Creado     | Captura en 1280px de la vista ACC 12                                      |
| web/docs/cambios/acc/evidencias/13-editar-perfil.webp      | Creado     | Captura en 1280px de la vista ACC 13                                      |
| web/docs/cambios/acc/evidencias/14-cambiar-contrasena.webp | Creado     | Captura en 1280px de la vista ACC 14                                      |
| web/src/features/acc/Module.jsx                            | Modificado | Cableado de rutas `?vista=perfil`, `editar-perfil` y `cambiar-contrasena` |
| web/src/features/acc/data/mockAcc.js                       | Modificado | Datos de ejemplo para el flujo de perfil                                  |
| —                                                          | Eliminado  | No aplica                                                                 |

## 6. Cambios respecto a los wireframes

| Diseño original                      | Cambio                                               | Justificación                                                         |
| ------------------------------------ | ---------------------------------------------------- | --------------------------------------------------------------------- |
| Acceso directo por ruta de perfil    | Resolución mediante `?vista=` en `/dev/acc`          | Respetar la arquitectura modular de `Module.jsx` y el índice superior |
| Campo de cédula editable en borrador | Cédula enmascarada (`*******7890`) y en solo lectura | Reflejar restricción de cuenta verificada en el formulario de edición |

## 7. Componentes

### Creados

- `ProfilePage.jsx`
- `EditProfilePage.jsx`
- `ChangePasswordPage.jsx`

### Reutilizados

- Contenedor y navegación de `Module.jsx` (índice de vistas ACC) y datos de `mockAcc.js`.

## 8. Interacciones visuales

- Navegación: Cambio entre pestañas `12 · Perfil`, `13 · Editar` y `14 · Clave` desde el índice de ACC.
- Formularios: Validación local de campos obligatorios, teléfono de contacto y reglas de contraseña (8–128 caracteres, mayúscula y número).
- Botones: Acciones de navegación entre vistas y controles de visibilidad en campos de contraseña.
- Modales: No aplica.
- Estados: Estado verificado (_Moradora verificada_), solo lectura en cédula y errores de validación local.
- Datos ficticios: Perfil de ejemplo (`Ana Torres`, `ana.torres@barrioseguro.invalid`, `Jipiro · Manzana B`).

## 9. Pruebas realizadas

| Prueba            | Resultado                                                                |
| ----------------- | ------------------------------------------------------------------------ |
| npm run lint      | 0 errores                                                                |
| node --test       | 3/3 aprobadas en `acc-profile.test.js` (48/48 reportadas en el proyecto) |
| npm run build     | Exitoso (2349 módulos transformados)                                     |
| Navegación visual | Verificada en 1280px sin fallback "Página no disponible"                 |
| Modales y estados | No aplica (sin modales en las vistas 12–14)                              |
| Diseño adaptable  | Pendiente de validación interactiva móvil                                |

## 10. Evidencias

- ![Perfil](evidencias/12-perfil.webp)
- ![Editar perfil](evidencias/13-editar-perfil.webp)
- ![Cambiar clave](evidencias/14-cambiar-contrasena.webp)

## 11. Instrucciones para visualizar

- Ruta de desarrollo: `/dev/acc`
- Pantalla: `12 · Perfil` (`?vista=perfil`), `13 · Editar` (`?vista=editar-perfil`) y `14 · Clave` (`?vista=cambiar-contrasena`)
- Pasos para probar: Ejecutar `npm run dev` dentro de `web/`, abrir cada URL con `?vista=` y verificar que cargue el formulario correspondiente sin caer en "Página no disponible".

## 12. Errores conocidos

- No aplica.

## 13. Pendientes

- Validación interactiva completa en resoluciones móviles y estados de error/carga del servidor.

## 14. Integración con backend

Pendiente para la siguiente fase.
