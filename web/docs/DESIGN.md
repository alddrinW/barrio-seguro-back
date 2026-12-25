# Sistema de diseño del frontend

Reglas visuales y de interfaz de la web de Barrio Seguro, tomadas de lo que **ya existe** en `web/src/shared/styles/tailwind.css` y `web/src/shared/components/`. Si algo aquí contradice a Figma, manda Figma y este documento se corrige.

- Fuente de los valores: [`tailwind.css`](../src/shared/styles/tailwind.css) (bloque `@theme`).
- Diseños de referencia: las 88 pantallas del [inventario](INVENTARIO_88.csv) (archivos "BS · WEB · … V2.png" exportados de Figma; las imágenes no se suben al repositorio salvo acuerdo).
- Cómo se organiza el código: [ARCHITECTURE.md](ARCHITECTURE.md). Reglas de datos sensibles en pantalla: [PRIVACY.md](PRIVACY.md).

> **Estado (15/12/2026): el diseño se escribe con Tailwind CSS v4.** Los tokens viven en `tailwind.css` y generan las utilidades (`bg-primary`, `text-muted`, `border-line`…). Los CSS antiguos (`tokens.css`, `global.css` y los de layouts y MOR-MAP) ya no existen. Los componentes y tokens siguen siendo **provisionales** (así lo dice el `README.md` de `web/`): fijan un punto de partida coherente para los 11 módulos restantes, no un UI Kit definitivo. La migración está autorizada por el líder y validada visualmente (15/12/2026); hasta que se integre en `develop-web`, el código publicado en esa rama sigue con CSS plano.

---

## 1. Principios

1. **Claridad antes que decoración.** Las personas usan la app en momentos de tensión (una emergencia) o de incomodidad (pedir ayuda en privado). Texto claro, un objetivo principal por pantalla.
2. **Accesible por defecto.** Teclado, foco visible, contraste, etiquetas. Es un requisito, no un extra.
3. **Calma en lo sensible.** Las pantallas de ayuda, violencia intrafamiliar y personas vulnerables evitan alarmismo y adornos (ver [PRIVACY.md](PRIVACY.md#6-pantallas-de-máxima-sensibilidad)).
4. **Rojo solo para lo que lo merece.** El color de peligro se reserva para emergencia, errores y acciones destructivas.
5. **Todos los estados.** Toda pantalla con datos define cargando, vacío, error y éxito.
6. **Español claro.** Etiquetas y mensajes en español neutro y sin tecnicismos. Nunca mostrar valores crudos del backend (`PATRULLA_DESPACHADA`) al usuario.

## 2. Tokens

Definidos en el bloque `@theme` de `tailwind.css`. Cada variable genera sus utilidades: `--color-primary` → `bg-primary`, `text-primary`, `border-primary`. **Usar siempre el token, nunca un valor escrito a mano** (hoy no hay ningún color hexadecimal suelto en las clases).

### 2.1 Color

| Token | Valor | Utilidades de ejemplo | Uso |
|---|---|---|---|
| `--color-primary` | `#2d59a7` | `bg-primary`, `text-primary` | Acción principal, enlaces, foco, elemento activo |
| `--color-primary-hover` | `#234786` | `hover:bg-primary-hover` | Botón principal al pasar el cursor |
| `--color-primary-soft` | `#e5edf9` | `bg-primary-soft` | Fondo del elemento activo del menú |
| `--color-danger` | `#b72e25` | `bg-danger`, `text-danger` | Emergencia, errores, acciones destructivas |
| `--color-danger-soft` | `#fce8e6` | `bg-danger-soft` | Fondo suave de peligro |
| `--color-success` / `-soft` | `#26734b` / `#e7f3eb` | `text-success`, `bg-success-soft` | Confirmación y estado correcto |
| `--color-warning` / `-soft` | `#865d0c` / `#fff2d6` | `text-warning`, `bg-warning-soft` | Atención, pendiente |
| `--color-warning-text` | `#795309` | `text-warning-text` | Texto sobre fondo de advertencia |
| `--color-warning-border`, `-accent`, `-soft-hover` | `#e1a524`, `#f6e3b4`, `#fdecc4` | | Variantes de advertencia (tarjetas de acción) |
| `--color-important` | `#95620b` | `text-important`, `bg-important` | Urgencia "importante" en el mapa |
| `--color-ink` | `#152440` | `text-ink` | Texto principal |
| `--color-muted` | `#526277` | `text-muted` | Texto secundario, ayudas, etiquetas |
| `--color-canvas` | `#f4f6f9` | `bg-canvas` | Fondo de la página |
| `--color-surface` | `#ffffff` | `bg-surface` | Tarjetas, menús, encabezados |
| `--color-line` | `#dce3ed` | `border-line` | Bordes y separadores |
| `--color-field` | `#8998ad` | `border-field` | Borde de los campos de formulario |
| `--color-neutral-soft` | `#e8edf2` | `bg-neutral-soft` | Etiqueta de estado neutro |
| `--color-action-hover` | `#fafcff` | | Fondo al pasar el cursor sobre accesos |
| `--color-map` | `#e5ece7` | `bg-map` | Fondo del mapa ilustrativo |

Sombras: `--shadow-dialog` (diálogo de emergencia) y `--shadow-card-hover` (tarjetas de acceso).

Los nombres cambiaron respecto a la versión con CSS plano: `--color-text` es ahora `--color-ink`, `--color-bg` es `--color-canvas` y `--color-border` es `--color-line`.

### 2.2 Contraste verificado

Calculado con la fórmula de WCAG 2.1. Mínimos: **4.5:1** para texto normal, **3:1** para texto grande y para bordes de controles.

| Combinación | Contraste | Resultado |
|---|---|---|
| Texto (`ink`) sobre fondo (`canvas`) / sobre superficie | 14.3 / 15.5 | Cumple |
| Texto secundario (`muted`) sobre superficie / sobre fondo | 6.2 / 5.8 | Cumple |
| Primario sobre superficie (enlaces) | 6.8 | Cumple |
| Blanco sobre primario (botón) | 6.8 | Cumple |
| Primario sobre su fondo suave (menú activo) | 5.8 | Cumple |
| Blanco sobre peligro (botón) / peligro sobre superficie (error) | 6.1 | Cumple |
| Etiquetas: éxito / advertencia / peligro sobre su fondo suave | 5.1 / 5.3 / 5.2 | Cumple |
| `warning-text` sobre `warning-soft` | 6.2 | Cumple |
| `ink` sobre `neutral-soft` | 13.1 | Cumple |
| `important` sobre blanco | 5.2 | Cumple |
| Marcadores sobre el fondo del mapa: crítico / importante / bajo | 5.1 / **4.3** / 5.6 | El de "importante" queda **justo por debajo** de 4.5; sirve como marcador gráfico (mínimo 3:1) pero no como texto |
| **`field` (borde de campo) sobre superficie** | **2.9** | **No cumple** el 3:1 exigido a los bordes de controles |
| `line` (borde general) sobre superficie | 1.3 | Es decorativo (separa tarjetas); no debe ser el único indicador de un control |

Hallazgo pendiente: oscurecer `--color-field` a un valor con contraste ≥ 3:1 (por ejemplo `#7a8aa0` o más oscuro). Es un cambio de una sola línea en `tailwind.css`.

### 2.3 Tipografía

| Elemento | Tamaño | Notas |
|---|---|---|
| Cuerpo | `16px`, interlineado 1.5 | Definido en `@layer base` |
| `h1` | `32px`, negrita, interlineado 1.2 | Uno por pantalla |
| `h2` | `20px`, negrita | Título de sección o tarjeta |
| `small`, `text-muted` | Color `--color-muted` | Ayudas y datos secundarios |
| Etiquetas de estado | `text-sm` (14px) | |

Los tamaños de texto de Tailwind llevan interlineado 1.5 (se fijó en `@theme` para respetar el diseño original). Los títulos `h1` y `h2` y los párrafos reciben su estilo base de `tailwind.css`; no repetirlo en cada pantalla.

Familia: `--font-sans: Inter, Arial, sans-serif`. **Hoy no se carga ninguna fuente**, así que se ve Arial. Opciones: alojar Inter en el propio sitio (evita pedir recursos a terceros, ver [PRIVACY.md](PRIVACY.md#9-terceros-que-reciben-datos)) o cambiar la pila a fuentes del sistema.

Los enlaces van subrayados por defecto y en color primario; los que actúan como botón o como elemento de menú usan `no-underline`.

### 2.4 Espacio, forma y medidas

Se usa la escala de Tailwind (múltiplos de 4 px). Equivalencias con los antiguos tokens:

| Antes | Ahora |
|---|---|
| `--space-1` … `--space-8` (4, 8, 12, 16, 24, 32 px) | `1`, `2`, `3`, `4`, `6`, `8` (por ejemplo `p-6`, `gap-4`) |
| `--radius` 12px (tarjetas) | `rounded-xl` |
| Radio de botones y campos 8px | `rounded-lg` |
| `--control-height` 48px | `min-h-12` |
| `--sidebar-width` 240px | `15rem` (`grid-cols-[15rem_minmax(0,1fr)]`) |
| `--header-height` 80px | `min-h-20` |
| `--emergency-height` 72px | `min-h-18` |
| Ancho máximo del contenido 1440px | `max-w-[1440px]` |

Se prefieren las utilidades de la escala; los valores entre corchetes (`min-h-[68px]`) solo cuando el diseño de Figma lo exige.

## 3. Componentes compartidos

Están en `src/shared/components/` y se estilan con utilidades de Tailwind. Usarlos antes de crear uno nuevo.

| Componente | Props | Reglas |
|---|---|---|
| `Button` | `variant`: `primary` (por defecto), `secondary`, `danger`; `type` (por defecto `button`); `className` | Una sola acción `primary` por pantalla. `danger` solo para emergencia y acciones destructivas. Nunca usar un `div` como botón |
| `buttonStyles(variant, className)` | Función en `buttonStyles.js` | Da el aspecto de botón a un `<Link>` o `<a>`: `<Link className={buttonStyles('primary')}>` |
| `Card` | `className` | `<section>` con borde, fondo de superficie, `rounded-xl` y `p-6`. Cada tarjeta lleva un encabezado |
| `Field` | `label`, `hint`, `error`, `required`, `id` + atributos de `<input>` | Etiqueta siempre visible (no solo `placeholder`). `error` marca `aria-invalid` (el borde pasa a peligro con `aria-invalid:border-danger`) y enlaza el mensaje con `aria-describedby`. Solo cubre `<input>` |
| `Status` | `tone`: `neutral`, `success`, `warning`, `danger`; `icon`, `className` | Etiqueta redondeada. **El color no basta:** el texto debe decir el estado |
| `Loading` | `message` | `role="status"`, con indicador que se detiene con `motion-reduce` |
| `Empty` | `title`, hijos, `action` | Para listas sin resultados |
| `ErrorMessage` | hijos, `onRetry` | `role="alert"`; con `onRetry` muestra el botón Reintentar |
| `SkipLink` | `href`, hijos (por defecto "Saltar al contenido") | Aparece al recibir el foco. Lo usan `DevLayout`, `ResidentLayout` y `AdminLayout` |
| `Standalone` | hijos | Página independiente centrada y sin layout (inicio público, 404) |
| `ModuleOverview` | `module` | Solo para el catálogo de desarrollo |
| `IconButton` | `label` (obligatorio), `icon`, `variant`, `size` | Botón solo con ícono; `label` es su nombre accesible |
| `Select`, `TextArea`, `Checkbox`, `RadioGroup`, `Switch`, `SearchField`, `PasswordField` | Como `Field`: `label`, `hint`, `error`, `required`, `id` | Mismo patrón de etiqueta, ayuda y error. `Switch` usa `role="switch"`; `Checkbox` admite `indeterminate` |
| `Modal` | `open`, `onClose`, `title`, `description`, `size`, `footer`, `initialFocusRef`, `dismissible` | Sobre `<dialog>`: foco al título, Esc cierra, el foco vuelve a quien lo abrió |
| `ConfirmDialog` | `open`, `onConfirm`, `onCancel`, `tone`, `loading`, `demo` | En `danger` el foco empieza en Cancelar. Explicar el efecto de la acción |
| `ToastProvider`, `useToast` | `show({ tone, title, message, duration })` | Los errores no se cierran solos. Poner el proveedor una vez por pantalla o layout |
| `DataTable`, `Pagination` | `columns`, `rows`, `state`, `sort`, `onSortChange`, `meta`, `onPageChange` | `meta` tiene la forma del backend (`total`, `page`, `limit`, `totalPages`). `useTableState` resuelve orden y página con datos ficticios |
| `StatusBadge`, `UrgencyBadge` | `status` / `level` | Textos del catálogo `lib/statusCatalog.js`; siempre con ícono |
| `KpiCard`, `PageHeader`, `Tabs` + `TabPanel`, `Timeline`, `FilterPanel` + `FilterChips` | Ver `/dev/ui-kit` | |
| `Calendar`, `AccessSelector` | Ver `/dev/ui-kit` | `AccessSelector` es provisional |
| `BarChart`, `LineChart` | `title`, `summary`, datos | SVG propio con tabla equivalente; sin librería |
| `ScreenViewer` | `screens` | Visor de desarrollo de un módulo (`?pantalla=` y `?estado=`) |

### Cómo se escriben las clases

1. **Siempre con tokens:** `bg-primary`, `text-ink`, `border-line`. Nada de colores hexadecimales entre corchetes.
2. **`cn()` para combinar** (`src/shared/lib/cn.js`): une clases condicionales y resuelve conflictos con `tailwind-merge`; la última gana. Es lo que permite que un componente acepte `className` sin romperse.
3. **Clases repetidas, a un solo sitio:** si un grupo de clases se usa en varios lugares de un módulo, se guarda en un archivo propio del módulo, como `features/mor-map/ui.js` (`panel`, `panelHeader`, `toneText`…), o se convierte en componente. No se copian y pegan cadenas largas.
4. **`@apply` solo en `@layer base`** de `tailwind.css`, para estilos de etiquetas HTML. No usarlo para crear "clases propias" nuevas.
5. **Variantes de estado con las del propio Tailwind:** `hover:`, `focus-visible:`, `disabled:`, `aria-invalid:`, `motion-reduce:`.
6. **Datos dinámicos:** lo que depende de un valor calculado (posición de un marcador, zoom) puede usar `style`. Hoy hay 2 usos, ambos en `IllustrativeMap.jsx`.

### Componentes que aún faltan

Selector de fecha y hora (hoy solo existe `Calendar` de un día), subida de archivos con vista previa y selector de ubicación. Crearlos en `shared/components/` con las mismas reglas de accesibilidad. El catálogo de todo lo existente está en `/dev/ui-kit`.

## 4. Estados de una pantalla

Toda pantalla que muestra datos del servidor debe resolver estos casos (los componentes de `Feedback` ya existen):

| Estado | Qué mostrar | Notas |
|---|---|---|
| Cargando | `Loading` con texto | No dejar la pantalla en blanco |
| Con datos | La lista o el detalle | |
| Vacío | `Empty` con una frase que oriente ("Aún no tienes avisos") | Sin culpar al usuario |
| Error de validación | `Field` con `error` por campo (el servidor envía `field` y `message`, ver [CONTRATO_API.md](CONTRATO_API.md#33-errores-por-campo-formularios)) | Mover el foco al primer campo con error |
| Error de red o servidor | `ErrorMessage` con opción de reintentar | |
| Sin permiso (`403`) | Pantalla "Acceso restringido" (ACC 31) | No revelar si el recurso existe |
| Sesión vencida (`401`) | Llevar al inicio de sesión | |
| Demasiados intentos (`429`) | Mensaje con el tiempo de espera y botón desactivado | |
| Guardando | Botón desactivado y texto "Guardando…" | Evita dobles envíos |

## 5. Accesibilidad

Reglas ya aplicadas en el código y que deben mantenerse:

| Regla | Dónde se ve |
|---|---|
| Idioma de la página `es` | `index.html` |
| Enlace "Saltar al contenido" | Componente `SkipLink` (`DevLayout`, `ResidentLayout`, `AdminLayout`) |
| Foco visible: contorno de 3px en color primario | `tailwind.css` (`@layer base`, `:focus-visible`) |
| `<nav>` con `aria-label`, `aria-current` en el elemento activo | `ResidentLayout` |
| Íconos decorativos con `aria-hidden="true"` | Los usos de lucide-react revisados (layouts, diálogo, MOR-MAP) |
| Diálogo nativo `<dialog>` con foco movido al título y `Esc` controlado | `EmergencyDialog` |
| Etiquetas asociadas y `aria-invalid` | `Field` |
| Alto mínimo de 48px en controles (44px en filtros) | `min-h-12` (`min-h-11` en filtros) |
| Respeto a `prefers-reduced-motion` | `motion-reduce:` solo en `ResidentHomePage.jsx` |

Reglas para lo nuevo:

1. Todo control se puede usar solo con teclado y el orden de tabulación sigue el orden visual.
2. Los formularios usan `<label>`; un `placeholder` nunca reemplaza la etiqueta.
3. La información no depende solo del color: acompañar con texto o ícono con nombre.
4. Los mensajes de error se anuncian (`role="alert"`) y se asocian al campo.
5. Los iconos que son botones llevan `aria-label`.
6. Al abrir un modal, mover el foco dentro; al cerrarlo, devolverlo a quien lo abrió.
7. Las imágenes con contenido llevan texto alternativo; las decorativas, `alt=""`.
8. Respetar `prefers-reduced-motion` con `motion-reduce:` en toda animación nueva. **Hoy solo un archivo lo hace.**
9. El mapa debe tener una alternativa en lista para quien no puede usarlo (MOR-MAP ya muestra resultados en lista junto al mapa).
10. Probar con zoom al 200% y a 320px de ancho.

## 6. Diseño adaptable

Tailwind trae puntos de quiebre propios (`sm:`, `md:`, `lg:`…), pero el código actual usa **valores a medida** con `max-[Npx]:`, copiados del diseño: `500`, `600`, `760`, `800`, `950`, `1000`, `1100` y `1200px`. Son ocho y no están documentados como sistema. El menú lateral pasa a la parte superior en `800px`.

**Propuesta:** unificar en tres, por ejemplo `600px` (móvil), `1024px` (tableta) y `1200px` (escritorio), declararlos en `@theme` (`--breakpoint-*`) y reemplazar los valores sueltos. Mientras tanto, nuevas pantallas usan `max-[800px]:` y `max-[1024px]:`.

Se diseña primero para ancho de escritorio (fase 1), pero cada pantalla debe seguir siendo usable a 320px porque los vecinos lo harán desde el teléfono.

## 7. Color por significado

| Significado | Color | Dónde |
|---|---|---|
| Acción principal, enlace, selección | Primario | Botones, menú activo, foco |
| Emergencia, error, destructivo | Peligro | Botón de emergencia, mensajes de error, "Eliminar" |
| Confirmación, completado | Éxito | Estado "Atendido", paso final del diálogo |
| Atención, pendiente, aproximado | Advertencia | Estado "En revisión", etiquetas de verificación |
| Información neutra | Texto secundario sobre gris | Estado neutro |

### Urgencia de avisos

MOR-MAP usa tres tonos para la urgencia de un aviso (`critical`, `important`, `low`), asignados en `features/mor-map/ui.js` (`toneText`, `toneBackground`). La columna del backend es una **correspondencia propuesta** (el backend también tiene `severity` con `BAJA`, `MEDIA`, `ALTA`, `CRITICA`): confirmarla con Figma y el backend antes de conectar.

| Urgencia (`urgency` del backend) | Etiqueta en pantalla | Color |
|---|---|---|
| `EMERGENCIA` | Crítica | `danger` (`#b72e25`) |
| `IMPORTANTE` | Importante | `important` (`#95620b`, cercano a advertencia) |
| `INFORMATIVO` | Baja | `primary` (`#2d59a7`) |

La urgencia nunca se comunica solo con el color: el marcador lleva un ícono distinto y el listado, el texto.

## 8. Íconos

Librería: **lucide-react**. Tamaños en uso: 20 y 22 px en menús y botones (los más comunes), 30 px para marcas y emergencia, hasta 48 px en portada. Usar 20 px como valor por defecto. Todo ícono decorativo con `aria-hidden="true"`.

## 9. Deuda de diseño conocida

**Resuelto con la migración a Tailwind**

| Antes | Ahora |
|---|---|
| Colores escritos a mano que duplicaban los tokens | Todos son tokens en `@theme`; no queda ningún hexadecimal suelto en las clases |
| `border-radius: 8px` fijo en botones y campos | `rounded-lg` y `rounded-xl` |
| `!important` en MOR-MAP | No se usa |
| Archivos sobrantes de la plantilla de Vite (`App.jsx`, `App.css`, `index.css`) con un modo oscuro inactivo | Eliminados |
| Un CSS por módulo y por layout | Eliminados; todo se escribe en las clases del componente |

**Pendiente**

| Qué | Dónde | Qué hacer |
|---|---|---|
| Borde de campo con contraste 2.9:1 | `--color-field` en `tailwind.css` | Oscurecerlo a ≥ 3:1 |
| Fuente Inter no cargada | `--font-sans` | Alojarla localmente o cambiar la pila |
| Ocho puntos de quiebre a medida | Clases `max-[Npx]:` | Unificar (sección 6) |
| Marcador "importante" con 4.3:1 sobre el mapa | `--color-important` | Aceptable para un marcador gráfico; no usar como texto sobre el mapa |
| Dos usos de `style` en línea | `IllustrativeMap.jsx` (zoom y posición) | Afecta la política de contenido, ver [SECURITY.md](SECURITY.md#4-cabeceras-y-política-de-contenido-hosting) |
| Sin modo oscuro | — | No se pide en Figma |
| Componentes de formulario incompletos | `Field` | Ver sección 3 |

## 10. Cómo proponer un cambio visual

1. Cambiar el valor del token en el bloque `@theme` de `tailwind.css` (no en cada componente).
2. Verificar el contraste con la tabla de la sección 2.2.
3. Revisar las pantallas afectadas y actualizar este documento.
4. Si el cambio sale de Figma, anotar la versión del diseño en el PR.

