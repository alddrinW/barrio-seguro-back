# Arquitectura del frontend

Cómo está organizada la web de Barrio Seguro (`web/`), cómo se conectan sus piezas, y cómo debe crecer. Describe lo que **existe hoy** y marca como **Propuesta** lo que todavía no está construido.

> **Estado (15/12/2026): migración a Tailwind CSS v4 terminada, autorizada por el líder y validada visualmente.** Pruebas (30/30), lint y build pasan con ella. Falta el commit y la integración en `develop-web`; mientras tanto, el código publicado en esa rama todavía usa CSS plano. Este documento describe el código con Tailwind.

Documentos relacionados: [DESIGN.md](DESIGN.md) (sistema visual), [MAPA_PANTALLAS.md](MAPA_PANTALLAS.md) (pantallas y endpoints), [CONTRATO_API.md](CONTRATO_API.md), [SECURITY.md](SECURITY.md), [PRIVACY.md](PRIVACY.md), [GUIA_LAYOUTS.md](GUIA_LAYOUTS.md) y [CONTRIBUIR.md](CONTRIBUIR.md). La arquitectura del backend está en [`backend/rules/architecture.md`](../../backend/rules/architecture.md).

---

## 1. Visión general

```
  Navegador
     │
     ▼
  Web (React SPA, este documento)         ← fase 1: interfaces con datos ficticios
     │   fetch + Authorization: Bearer
     ▼                                       ← fase 2: conexión real
  API REST  /api  (Express + Prisma)      ← backend/, 138 endpoints
     │
     ▼
  PostgreSQL
```

- **Fase 1 (actual):** solo interfaces. Navegación, formularios, estados y modales con datos ficticios. Sin llamadas reales, sin autenticación, sin alertas reales. Está definida en [CONTRIBUIR.md](CONTRIBUIR.md).
- **Fase 2 (pendiente):** conectar cada pantalla al backend según [MAPA_PANTALLAS.md](MAPA_PANTALLAS.md), con autenticación real y control de acceso.

El frontend y el backend viven en el mismo repositorio pero se construyen y despliegan por separado. El `Dockerfile` de la raíz construye **solo el backend**; la web necesita su propio hosting con fallback de SPA.

## 2. Tecnología

| Pieza | Elección | Versión (package.json) |
|---|---|---|
| Interfaz | React | 19.3 |
| Lenguaje | JavaScript con JSX (sin TypeScript) | — |
| Empaquetador y servidor de desarrollo | Vite | 8.4 |
| Rutas | React Router | 8.5 |
| Íconos | lucide-react | 1.91 |
| Estilos | Tailwind CSS (plugin `@tailwindcss/vite`), tokens en `@theme` | 4.3 |
| Combinar clases | tailwind-merge (a través de `cn()`) | 3.7 |
| Lint | ESLint con reglas de React Hooks y React Refresh | 10.17 |
| Pruebas | Ejecutor nativo de Node (`node --test`) | Node 22 |

Hay **7 dependencias de producción** (React, React DOM, React Router, lucide-react, Tailwind, su plugin de Vite y tailwind-merge). No hay librería de mapas, de formularios, de estado global ni de peticiones. Cualquier dependencia nueva requiere autorización del líder.

## 3. Estructura de carpetas

```
web/
├── index.html                 Página base (lang="es")
├── vite.config.js             Plugins de React y de Tailwind (sin proxy)
├── eslint.config.js
├── .env.example               VITE_API_BASE_URL (vacía)
├── docs/                      Documentación (este archivo y los demás)
├── scripts/                   check-docs-links.mjs (revisa los enlaces de docs/)
├── tests/                     Pruebas con node --test
└── src/
    ├── main.jsx               Punto de entrada: Router + tailwind.css
    ├── app/                   Integración: rutas, layouts, navegación
    │   ├── App.jsx            Tabla de rutas
    │   ├── Home.jsx           Portada y catálogo de desarrollo
    │   ├── DevLayout.jsx      Marco del catálogo /dev
    │   ├── catalog.js         Inventario de 12 módulos y 88 pantallas
    │   ├── layouts/           Marcos de morador y administración + diálogo de emergencia
    │   └── navigation/        Secciones de menú y generadores de rutas
    ├── features/              Un módulo por bloque de pantallas
    │   ├── acc/  mor-map/  mor-rep/  mor-cuid/  mor-part/  comunidad/
    │   └── adm-seg/  adm-cuid/  adm-terr/  adm-int/  adm-part/  adm-dat/
    ├── shared/
    │   ├── components/        Button, buttonStyles, Card, Field, Feedback, SkipLink, Standalone, ModuleOverview
    │   ├── lib/cn.js          Une clases de Tailwind y resuelve conflictos
    │   ├── styles/tailwind.css Tokens (@theme) y estilos base
    │   └── api/client.js      Cliente fetch
    └── assets/                logo-barrio-seguro.webp
```

### Dueños de cada zona

Según [CONTRIBUIR.md](CONTRIBUIR.md): `src/app/` está a cargo de Mateo; `src/shared/components` y `src/shared/styles` se coordinan con Juan Campana y Mateo; cada módulo de `features/` tiene su responsable inicial (ver `catalog.js`). Las rutas globales, los tokens y los servicios comunes se coordinan con el líder.

## 4. Arranque y rutas

`index.html` → `src/main.jsx` crea el `BrowserRouter`, importa `tailwind.css` y monta `app/App.jsx`. Los módulos se cargan con `lazy()` y `Suspense`, así que cada uno es un fragmento aparte en el paquete.

| Ruta | Existe en producción | Qué muestra |
|---|---|---|
| `/` | Sí | Portada informativa sin datos. En desarrollo agrega un enlace al catálogo |
| `*` | Sí | "Página no disponible" |
| `/dev` y `/dev/<módulo>` | **No** (solo con `import.meta.env.DEV`) | Catálogo y resumen de cada módulo |
| `/dev/preview/resident/:section?` | **No** | Layout del morador con la pantalla de esa sección |
| `/dev/preview/admin/:role?/:section?` | **No** | Layout de administración con selector de rol de demostración |

Consecuencia: **hoy un usuario no puede entrar a ninguna pantalla en producción.** Todo el trabajo visual vive bajo `/dev`.

> Las vistas previas (`ResidentLayoutPreview`, `AdminLayoutPreview`) funcionan como "pegamento": leen la sección de la URL, eligen qué página dibujar dentro del layout y controlan el diálogo de emergencia. En la fase 2 deben convertirse en rutas reales.

### Propuesta de rutas para la fase 2

| Zona | Prefijo | Acceso |
|---|---|---|
| Pública | `/`, `/acceso/*` (ACC 01, 02, 04, 05, 08, 10, 27) | Sin sesión |
| Morador | `/app/*` con `ResidentLayout` | Sesión y rol de vecino |
| Administración | `/admin/*` con `AdminLayout` | Sesión y rol de directiva, presidencia, autoridad o superadmin |
| Acceso restringido | ACC 31 | Cualquier `403` |

Una "guarda" de ruta solo decide qué pantalla dibujar; no reemplaza la autorización del servidor (ver [SECURITY.md](SECURITY.md)).

## 5. Módulos (`features/`)

Cada módulo corresponde a un bloque del inventario de Figma y es independiente de los demás.

```
features/<modulo>/
├── Module.jsx       Índice de desarrollo (no es una pantalla final)
├── README.md        Qué pantallas cubre y su estado
├── pages/           Pantallas completas
├── components/      Piezas propias del módulo
├── data/            Datos ficticios y lógica pura (búsqueda, filtros, modelos de vista)
├── ui.js            Clases de Tailwind compartidas dentro del módulo (si hacen falta)
├── services/        (Propuesta) llamadas a la API del módulo
└── hooks/           (Propuesta) lógica de estado reutilizable
```

Reglas:

1. Una página contiene **solo su contenido**. No lleva menú, encabezado global, barra de emergencia ni `BrowserRouter`: eso lo aportan los layouts.
2. Un módulo no importa archivos de otro módulo. Si dos módulos necesitan lo mismo, se sube a `shared/`.
3. La lógica pura (filtrar, buscar, armar modelos de vista) va en `data/` como funciones sin React, para poder probarla con `node --test`. MOR-MAP ya sigue este patrón.
4. Las clases de Tailwind que se repiten dentro de un módulo se guardan en su `ui.js` (MOR-MAP: `panel`, `panelHeader`, `toneText`…) o se convierten en componente. No hay CSS por módulo.
5. Solo MOR-MAP está implementado. Los otros 11 módulos son esqueletos.

## 6. Layouts y navegación

| Pieza | Archivo | Función |
|---|---|---|
| Marco del morador | `app/layouts/ResidentLayout.jsx` | Menú lateral, encabezado con alertas y perfil, área de contenido y barra de emergencia |
| Marco de administración | `app/layouts/AdminLayout.jsx` | Menú por rol y encabezado |
| Diálogo de emergencia | `app/layouts/EmergencyDialog.jsx` | `<dialog>` modal con pasos `confirm` → `completed` |
| Secciones del morador | `app/navigation/residentNavigation.js` | 9 secciones: título, módulo y código de pantalla |
| Secciones de administración | `app/navigation/adminNavigation.js` | 4 roles (`directiva`, `presidencia`, `superadmin`, `autoridad`) y sus secciones |

El menú se construye a partir de esos objetos; cada entrada apunta a un módulo y a un código del inventario. Las pruebas de `tests/navigation.test.js` cubren las secciones, los roles y la generación de rutas.

Pendientes conocidos: la sección "Alertas" de administración no tiene módulo ni código asignados, y los roles del menú son de demostración hasta que exista el perfil real.

### Emergencia

El estado del diálogo es local (`null` → `'confirm'` → `'completed'`) y **ficticio**. En la fase 2 el paso final debe depender de la respuesta real del servidor (`POST /emergencies/panic-trigger`); reglas en [SECURITY.md](SECURITY.md#35-emergencias).

## 7. Capa de datos

### Hoy

Cada módulo trae sus datos ficticios en `data/` y el estado vive en componentes (`useState`). No hay estado global.

El cliente `shared/api/client.js` está listo pero sin uso: valida la base y las rutas, soporta `FormData` y JSON, y lanza `ApiError(status)`. Tiene brechas importantes (no manda el token, descarta el cuerpo de los errores). Detalle y propuesta en [CONTRATO_API.md](CONTRATO_API.md#36-lo-que-hace-hoy-el-cliente-sharedapiclientjs--brecha).

### Propuesta para la fase 2

```
Página (pages/)
   │ usa
   ▼
Hook del módulo (hooks/)        estado: cargando, error, vacío, datos
   │ llama
   ▼
Servicio del módulo (services/) una función por endpoint; conoce rutas y cuerpos
   │ usa
   ▼
Cliente (shared/api/client.js)  token, errores, JSON, 401/403/429
   │
   ▼
 API /api
```

- Un **servicio** por módulo, con una función por endpoint (`listMyIncidents()`, `createIncident(data)`). Las pantallas nunca arman rutas a mano.
- Un **modelo de vista** convierte la respuesta de la API en lo que la pantalla necesita (como ya hace `mapDetails.js` con los datos ficticios). Así un cambio en la API se corrige en un solo lugar.
- Los tres estados de toda pantalla con datos —cargando, error y vacío— usan los componentes de `Feedback.jsx`.
- **Sesión:** un único módulo guarda el token y expone el usuario y su rol. Lugar de almacenamiento pendiente de decisión (ver [CONTRATO_API.md](CONTRATO_API.md#26-dónde-guardar-el-token--propuesta)).
- **Estado global:** no hace falta mientras la única información compartida sea la sesión; un contexto de React basta. Cualquier librería de estado necesita autorización.

## 8. Estilos

Todo el estilo se escribe con utilidades de Tailwind en las propias clases de cada componente. Detalle en [DESIGN.md](DESIGN.md).

| Pieza | Dónde | Qué hace |
|---|---|---|
| Tokens | `shared/styles/tailwind.css` (`@theme`) | Colores, sombras y fuente; cada variable genera sus utilidades (`bg-primary`) |
| Estilos base | `tailwind.css` (`@layer base`) | Cuerpo, enlaces, foco, `h1`, `h2`, `p` y `small` |
| Componentes comunes (UI Kit) | `shared/components/` | `Button`, `Card`, `Field`, `Modal`, `DataTable`, `Toast`… con sus clases. Catálogo en `/dev/ui-kit` |
| Lógica pura compartida | `shared/lib/` | Tablas, filtros, calendario, escalas de gráficos y catálogo de estados, sin React y con pruebas |
| `cn()` | `shared/lib/cn.js` | Combina clases condicionales y deja ganar a la última |
| Clases del módulo | `features/<modulo>/ui.js` | Cadenas de clases repetidas dentro de un módulo |

Ya no existen `tokens.css`, `global.css` ni los CSS de layouts y MOR-MAP. El CSS compilado de producción pesa unos 27 kB.

## 9. Pruebas

| Qué | Dónde | Cómo |
|---|---|---|
| Inventario de 12 módulos y 88 pantallas | `tests/base.test.js` | `node --test` |
| Cliente de API (con `fetch` simulado) | `tests/base.test.js` | idem |
| Navegación del morador y de administración | `tests/navigation.test.js` | idem |
| Lógica de MOR-MAP (lugares, incidentes, filtros, fichas) | `tests/mor-map-*.test.js` | idem |

Hoy son 30 pruebas (todas pasan) que cubren **lógica pura**. No hay pruebas de componentes, de accesibilidad ni de extremo a extremo. Se corren desde `web/` (no desde la raíz, que también arrastra el backend).

Orden de verificación antes de cada PR: `npm run lint`, `node --test`, `npm run build`.

## 10. Construcción y entornos

| Aspecto | Estado |
|---|---|
| Scripts | `dev`, `build`, `lint`, `preview` |
| Plugins de Vite | `@vitejs/plugin-react` y `@tailwindcss/vite` |
| Variable de entorno | `VITE_API_BASE_URL` en `.env.local` (no se versiona). Debe incluir `/api` |
| Proxy de desarrollo | No configurado. Hoy el backend se alcanza directamente y depende de CORS |
| Hosting de producción | **No definido.** Necesita fallback de SPA y las cabeceras de [SECURITY.md](SECURITY.md#4-cabeceras-y-política-de-contenido-hosting) |
| CI | No hay |

## 11. Decisiones tomadas y pendientes

**Tomadas**

| Decisión | Motivo |
|---|---|
| React + Vite | Base generada por Vite |
| JavaScript sin TypeScript | Equipo y plazo; se puede reconsiderar |
| Tailwind CSS v4 con tokens en `@theme` | Un solo sistema de estilos para varias personas en paralelo; los tokens de Figma se conservan como tema. Autorizada por el líder y validada visualmente (15/12/2026); pendiente de commit e integración |
| `cn()` con tailwind-merge | Permite que los componentes acepten `className` sin conflictos |
| Rutas con `lazy()` | Un fragmento por módulo, carga bajo demanda |
| Módulos aislados por bloque de Figma | Varias personas trabajan en paralelo sin pisarse |
| Datos ficticios en `data/` y lógica pura | Permite probar sin navegador |
| Rutas `/dev` solo en desarrollo | Nada de pantallas sin autenticación en producción |
| `node --test` en vez de Jest o Vitest | Sin dependencias nuevas |

**Pendientes de decidir**

| Tema | Opciones | Notas |
|---|---|---|
| Integración de la migración a Tailwind | Autorizada por el líder el 15/12/2026. Falta decidir si va por rama y PR o por commit directo en `develop-web` | `CONTRIBUIR.md` exige autorización del líder para dependencias nuevas |
| TypeScript | Mantener JavaScript o migrar | Los contratos de la API se beneficiarían de tipos |
| Almacenamiento del token | Memoria o `sessionStorage` | Ver CONTRATO_API |
| Librería de mapas | Leaflet, MapLibre u otra | Define el proveedor de teselas y afecta [PRIVACY.md](PRIVACY.md) |
| Librería de formularios y validación | Ninguna, o una | Hay mucho formulario en ACC y ADM |
| Puntos de quiebre | Unificar los ocho valores a medida | Ver DESIGN.md |
| Hosting y CI | — | Falta todo |

## 12. Deuda técnica conocida

| Qué | Detalle |
|---|---|
| Tipografía | `--font-sans` pide `Inter`, pero no se carga ninguna fuente: en la práctica se ve Arial |
| Borde de campo | `--color-field` tiene contraste 2.9:1 (mínimo 3:1). Ver DESIGN.md |
| Puntos de quiebre | Ocho valores a medida con `max-[Npx]:` en lugar de un sistema |
| Módulos del catálogo en producción | El paquete incluye los 11 fragmentos de módulos aunque ninguna ruta de producción los alcanza |
| Rutas de la vista previa | Las pantallas reales cuelgan de `/dev/preview/…` |
| `style` en línea | 2 usos en `IllustrativeMap.jsx` (zoom y posición de marcadores); condicionan la política de contenido |
| Documentación de estado | `00-cierre-visual.md` y el README de `mor-map` aún dicen que el PR está pendiente, y `CONTRIBUIR.md` hablaba de `develop-mobile` en vez de `develop-movil` (ya corregido) |

**Resuelto con la migración:** los archivos sobrantes de la plantilla de Vite (`src/App.jsx`, `App.css`, `index.css`), los colores escritos a mano y los CSS por módulo.

## 13. Cómo agregar una pantalla nueva

1. Ubicarla en [MAPA_PANTALLAS.md](MAPA_PANTALLAS.md): módulo, HU y endpoints.
2. Crear `features/<modulo>/pages/<Nombre>Page.jsx` con solo su contenido.
3. Poner los datos ficticios y la lógica en `features/<modulo>/data/`.
4. Reutilizar `Button`, `Card`, `Field` y `Feedback`; escribir el estilo con utilidades de Tailwind y tokens (sin colores a mano) y, si se repiten clases, guardarlas en el `ui.js` del módulo. Seguir [DESIGN.md](DESIGN.md).
5. Conectarla a su sección en `app/navigation/*` (lo hace quien lleva las rutas).
6. Escribir pruebas de la lógica pura en `tests/`.
7. Documentarla con [PLANTILLA_FEATURE.md](PLANTILLA_FEATURE.md) en `docs/cambios/<modulo>/`.
8. Pasar la lista de [SECURITY.md](SECURITY.md#6-lista-de-comprobación-para-cada-pull-request) y, si maneja datos personales, la de [PRIVACY.md](PRIVACY.md#11-lista-de-comprobación-para-pantallas-con-datos-personales).
9. Actualizar el estado de la fila en MAPA_PANTALLAS.md.

## 14. Mantenimiento

Actualizar este documento cuando se cree una carpeta nueva en `src/`, se agregue una dependencia, se resuelva una de las decisiones pendientes, se pase de la vista previa a rutas reales o empiece la fase 2.
