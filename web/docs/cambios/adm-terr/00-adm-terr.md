# ADM-TERR · Territorio (06 a 31C)

## 1. Información general
- Responsable: Juan Campana
- Fecha: 15/12/2026
- Módulo: `web/src/features/adm-terr`
- Rama: `develop-web`
- Estado: implementado con datos ficticios; pendiente de revisión visual

## 2. Objetivo
Pantallas visuales de puntos públicos, censo familiar, sectores y capacidad, y catálogos administrativos. Sin conexión al backend.

## 3. Diseños implementados
| Código | Pantalla, estado o modal | Estado |
|---|---|---|
| 06 | Puntos públicos | Implementado |
| 06A | Filtros de puntos | Implementado (panel con chips) |
| 07 | Editar punto público | Implementado |
| 07A | Confirmar desactivación | Implementado |
| 07B | Historial de verificación | Implementado |
| 11 | Censo familiar | Implementado |
| 11A | Registrar familia | Implementado, **solo visual** |
| 12 | Ficha familiar y residentes | Implementado |
| 12A | Editar residente | Implementado |
| 12B | Confirmar baja | Implementado |
| 13 | Sectores y capacidad | Implementado |
| 13A | Confirmar capacidad | Implementado |
| 31 | Catálogos administrativos | Implementado |
| 31A | Editar elemento | Implementado |
| 31B | Confirmar desactivación | Implementado |
| 31C | Referencia de catálogos | Implementado (contenido supuesto) |

## 4. Cambios realizados
### Agregado
- `pages/` (6), `components/` (6), `modals/` (9), `data/` (4) y `ui.js`; `tests/adm-terr-data.test.js` (8 pruebas).
- Estados `validado` y `por_validar` en `shared/lib/statusCatalog.js`.
### Modificado
- `Module.jsx`: ahora usa `ScreenViewer` con las 16 entradas. `README.md` actualizado.

## 5. Decisiones de privacidad y seguridad
- **11A es solo visual** (hallazgo B5: el censo del backend crea cuentas con contraseña fija). No hay campo de contraseña, no se crea ninguna cuenta y se muestra un aviso de demostración.
- 11A, 12 y 12A avisan que se ingresan datos de terceros y posibles menores; 11A pide confirmar que se informó a los integrantes.
- Los datos solo guardan la cédula enmascarada; hay una prueba que lo verifica. Los listados no muestran dirección exacta ni cédula.
- La URL del visor no lleva datos personales (`?pantalla=12&estado=ready`).
- La capacidad se muestra con texto y ícono, no solo con color (`role="meter"`).
- 13 muestra el selector de sector solo con `role="superadmin"`; los demás roles ven su sector fijo.

## 6. Cambios respecto a los wireframes
No se revisaron los diseños de Figma. Supuestos: 06A como panel desplegable, 31C como modal con las pantallas que usan cada elemento.

## 7. Pruebas realizadas
| Prueba | Resultado real | Observaciones |
|---|---|---|
| `npm run lint` | Sin errores | |
| `node --test` | 68 pruebas pasan (todo el repositorio) | 8 son de ADM-TERR |
| `npm run build` | Correcto | |
| Render de servidor de las 16 pantallas en los 4 estados | Correcto | |
| Navegación visual, teclado y foco | **Pendiente** | |

## 8. Instrucciones para visualizar
- Ruta de desarrollo: `/dev/adm-terr`. Elegir la pantalla y el estado (con datos, cargando, vacío, error).

## 9. Huecos del backend anotados (no implementados)
- 12 tiene confianza "Media" en `MAPA_PANTALLAS.md`.
- 11A: el endpoint crea cuentas con contraseña por defecto.

## 10. Pendientes
- Revisión visual contra Figma y en navegador.
- Conectar al menú de administración (`src/app`, zona de Mateo).
- Confirmar el contenido de 31C.
