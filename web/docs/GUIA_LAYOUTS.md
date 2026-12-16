# Guía de layouts compartidos — fase visual

Responsable de infraestructura y rutas: Mateo Merchán. Los layouts se incorporarán a `develop-web` mediante el PR de `feature/web-navigation`. Esta guía aplica una vez integrado y actualizado el código local.

## 1. Preparar el entorno
Desde la raíz, con cambios guardados:
```powershell
git fetch origin
git switch develop-web
git pull --ff-only origin develop-web
cd web
npm ci
npm run dev
```
Si ya trabajas en una rama propia, no pierdas tus avances: guarda/commitea cambios autorizados y ejecuta `git fetch origin` y `git merge origin/develop-web` desde esa rama. No hagas force push.

## 2. Qué existe
| Archivo (relativo a web/src/) | Función |
|---|---|
| app/layouts/ResidentLayout.jsx | Menú, encabezado, área dinámica y barra de emergencia del morador |
| app/layouts/AdminLayout.jsx | Menú y encabezado administrativo por rol |
| app/layouts/EmergencyDialog.jsx | Confirmación y resultado ficticio de emergencia |
| app/layouts/ResidentLayoutPreview.jsx | Control de navegación del morador y estado del modal |
| app/layouts/AdminLayoutPreview.jsx | Control de navegación y selector de rol de demostración |
| app/navigation/residentNavigation.js | Secciones, referencias y generador de rutas del morador |
| app/navigation/adminNavigation.js | Roles, secciones, referencias y generador de rutas administrativas |
| shared/styles/tailwind.css | Tailwind v4: tokens en `@theme` (colores, sombras, tipografía) y estilos base |
| shared/components/buttonStyles.js | Estilo de botón reutilizable para `<button>`, `<Link>` y `<a>` |
| assets/logo-barrio-seguro.webp | Recurso gráfico común |

## 3. Cómo programar una pantalla
Las páginas del módulo deben contener solamente su contenido; no añadir otro menú lateral, encabezado global, barra de emergencia ni un BrowserRouter. Cada módulo mantiene su propio `Module.jsx` y sus vistas locales. El líder conecta esas vistas a las rutas centrales cuando estén disponibles. Evitar anidar un layout dentro del catálogo `DevLayout` si esto duplica la navegación.

Ejemplo de página (archivo `features/mor-rep/pages/MyReportsPage.jsx`, ilustrativo):
```jsx
export default function MyReportsPage() {
  return (
    <section aria-labelledby="reports-title">
      <h1 id="reports-title">Mis avisos</h1>
      <p>Contenido visual con datos ficticios.</p>
    </section>
  );
}
```
El `Module.jsx` puede mostrar esta página o un selector local junto a sus otras vistas; conservar el acceso al inventario. No sustituir la ruta global sin coordinación.

## 4. Contratos de los layouts
Se importan como exportaciones por defecto. Para un archivo ubicado directamente en `src/features/<modulo>/pages/`, la ruta relativa a los layouts es `../../../app/layouts/ResidentLayout.jsx` o `../../../app/layouts/AdminLayout.jsx`. Para subcarpetas más profundas ajustar la ruta. La integración la coordina Mateo; el ejemplo muestra el contrato y no obliga a envolver cada página.

### ResidentLayout
| Prop | Significado |
|---|---|
| children | Contenido de la página |
| title | Título del encabezado; por defecto Inicio |
| active | ID de la sección seleccionada |
| onNavigate(id) | Callback de selección del menú |
| onAlerts() / onProfile() | Callbacks del encabezado |
| onEmergency() | Callback de apertura del modal |

IDs: `inicio`, `mapa`, `avisos`, `eventos`, `comunidad`, `cuidado`, `contactos`; encabezado: `alertas`, `perfil`. El nombre Ana Torres y su estado son ficticios y están fijados temporalmente en el layout.

### AdminLayout
| Prop | Significado |
|---|---|
| children | Contenido de la página |
| role | `directiva`, `presidencia`, `superadmin` o `autoridad` |
| title / active | Título y sección seleccionada |
| userName | Nombre ficticio |
| onNavigate(id, label) | Callback de selección del menú |
| onAlerts() / onProfile() | Callbacks del encabezado |

El menú visible es una propuesta UX, no una matriz de autorización. No usar `role` como mecanismo de seguridad.

### EmergencyDialog
`step`: `null` (cerrado), `confirm` (confirmación), `completed` (resultado ficticio). Recibe `onConfirm()` y `onClose()`. El controlador se encuentra en ResidentLayoutPreview. Coordinar con Aidan las referencias MOR-REP y evitar crear otro modal global. No hace llamadas ni envía registros.

## 5. Rutas de demostración
| Ruta local | Uso |
|---|---|
| `/dev` | Catálogo de los 12 módulos |
| `/dev/<slug>` | Entrada al módulo de cada responsable |
| `/dev/preview/resident/inicio` | Layout y navegación del morador |
| `/dev/preview/resident/mapa` | Referencia MOR-MAP 02A |
| `/dev/preview/resident/avisos` | Referencia MOR-REP 14 |
| `/dev/preview/admin/directiva/resumen` | Panel ADM-SEG 01 |
| `/dev/preview/admin/presidencia/interbarrial` | ADM-INT 41 |
| `/dev/preview/admin/superadmin/resumen` | ADM-DAT 23 |
| `/dev/preview/admin/autoridad/resumen` | ADM-DAT 24 |

Las vistas previas todavía muestran contenido provisional y enlaces al catálogo, no las páginas finales. `App.jsx` condiciona estas rutas a `import.meta.env.DEV`; se han observado archivos de previsualización en el build. Queda pendiente verificar las rutas en producción y evaluar exclusión de sus recursos. No colocar datos privados en código de demostración.

## 6. Estándares visuales
Usar utilidades de Tailwind con los tokens de `tailwind.css` (`bg-primary`, `text-danger`, `text-ink`, `bg-surface`, `border-line`, `p-4`, `min-h-12`, etc.) y los botones con `buttonStyles()`/`<Button>`. Usar Lucide React, texto legible, etiquetas junto a iconos, foco visible y controles de al menos 48 px según el sistema. Evitar textos repetidos, pantallas independientes por cada estado y CSS global no coordinado.

## 7. Revisión y entrega
Desde `web/`: `npm run lint`, `node --test`, `npm run build`. Comprobar teclado, modales, estados y resoluciones manualmente. Documentar en `docs/cambios/<modulo>/`. Commit directo en `develop-web`. Ver [CONTRIBUIR.md](CONTRIBUIR.md).
