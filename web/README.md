# Barrio Seguro · Web
Base de React + JavaScript + Vite + ESLint. Instalar en `web/` del repositorio existente, en `feature/web-core`. Conservar el package.json, package-lock.json, vite.config.js y configuración ESLint generados por Vite.

## Instalación
Desde web: `npm install react-router lucide-react`, `npm run lint`, `node --test`, `npm run build`, `npm run dev`.
La ruta `/dev` contiene el catálogo temporal de los 12 módulos y 88 referencias. No incluye datos reales ni autenticación simulada. La navegación de desarrollo no es la navegación definitiva por roles. No se ofrece en producción; la raíz de producción es una página informativa sin acceso a datos.

## Estructura
- `src/app`: rutas de desarrollo y catálogo; integración por el líder.
- `src/features`: módulo aislado por bloque; cada equipo crea pages/components/services/hooks allí según necesidad.
- `src/shared/components` y `styles`: componentes y tokens provisionales del rediseño, no UI Kit definitivo. Los estilos usan Tailwind CSS v4: los tokens están en `src/shared/styles/tailwind.css` (`@theme`) y el estilo se escribe con utilidades en las clases de cada componente, sin archivos CSS por módulo. Reglas en `docs/DESIGN.md`.
- `src/shared/api`: cliente fetch sin contratos de API inventados. Configurar `.env.local` después de confirmar base URL, CORS y estrategia de sesión; nunca guardar secretos en VITE_* (son públicos).
- `tests`: pruebas de inventario y cliente API con fetch simulado.
- `docs`: inventario exacto de diseños y reglas.

## Antes de producción
Confirmar endpoints, catálogos, errores, RBAC y alcance de recursos en backend. Implementar autenticación real y control de navegación; el servidor autoriza cada operación. No mostrar datos privados ni registrar una emergencia sin respuesta confirmada. Configurar fallback SPA en el hosting, sin cambiar el Dockerfile del backend. Sustituir marca provisional por logo oficial y validar UX/accesibilidad. La carpeta de diseños no se sube al repositorio salvo acuerdo.

## Documentación
Índice completo en [docs/README.md](docs/README.md): arquitectura, diseño, seguridad, privacidad, contrato de API, mapa de pantallas y enlaces a la documentación del backend. Para comprobar los enlaces: `node scripts/check-docs-links.mjs`.
