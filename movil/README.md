# Barrio Seguro · App móvil (Flutter)

Aplicación móvil de Barrio Seguro para Jipiro. Hoy funciona solo con **datos ficticios**: no se conecta al backend.

## Requisitos

- Flutter 3.50 o superior (Dart 3.14, ver `pubspec.yaml`).

```bash
flutter pub get
flutter run
```

## Verificación

```bash
dart format lib test tool
flutter analyze
flutter test
```

Las capturas de `docs/capturas/` se regeneran con:

```bash
flutter test tool/capturas_test.dart
```

## Modo demo

En compilaciones de desarrollo, Bienvenida muestra **Modo demo**. Desde ahí se elige cómo responden los repositorios simulados:

| Escenario | Para revisar |
|---|---|
| Normal | Respuestas según los datos que escribas |
| Carga lenta (3 s) | Estados "Procesando…" y de carga |
| Sin conexión | Mensajes "No pudimos conectar" |
| Sin resultados | Listas vacías |
| Enlace de recuperación vencido | ACC 17 · Solicita un enlace nuevo |

Datos de prueba:

| Dato | Valor |
|---|---|
| Cédula | `0102030405` |
| Correo | `ana@example.com` |
| Contraseña | `Barrio2026` |
| Código comunitario válido / inválido | `JIP-2026` / `JIP-0000` |
| Bloqueo | 5 intentos fallidos → 15 minutos |

En "Revisa tu correo" (ACC 09), el botón **Abrir enlace del correo (demo)** simula el enlace de recuperación.

Desde **Modo demo → Pantallas por rol** se abre la **Red interbarrial** (ADM-INT 41–46). En esta sección nunca se muestran nombres de personas, ausencias, datos de cuidado, teléfonos ni direcciones exactas. `test/interbarrial/privacy_test.dart` comprueba los modelos y los datos, y `PrivacyGuard` bloquea teléfonos en los textos que salen del barrio.
Desde **Modo demo → Pantallas por rol** se abre el **Resumen de la directiva** (ADM-SEG). Ahí hay 24 avisos ficticios: 8 por validar, 6 en gestión y 10 atendidos.

## Estructura

```
lib/
  data/repositories/  interfaces de datos (contrato para conectar la API)
  data/fake/          repositorios simulados y ajustes del Modo demo
  models/             modelos
  navigation/         rutas con nombre (AppRoutes / AppNavigator)
  screens/            pantallas por módulo (acceso, perfil, map, home…)
  state/              AppScope (dependencias) y sesión
  theme/              colores, tipografía y tema
  utils/              validaciones y utilidades
  widgets/ui_kit/     componentes del UI Kit móvil v1.0
  widgets/layout/     cabecera y barra inferior
```

Para conectar el backend, implementa la interfaz del repositorio (por ejemplo `AuthRepository`) y pásala a `AppScope` en `main.dart`. Las pantallas no cambian.

## Accesibilidad

Criterio: WCAG 2.1 AA, pensando en personas mayores o con poca experiencia digital.

- El texto de apoyo menor de 18 px usa `AppColors.textMuted` (5,6:1). `textSecondary` (4,3:1) queda para iconos y texto grande.
- Las áreas táctiles miden al menos 48 dp, y botones y campos crecen con el tamaño de texto del sistema (hay pruebas al 200 %).
- Los iconos son de Material con etiqueta semántica, no caracteres. Los errores se anuncian y llevan ícono además del color.

## Fuentes

Montserrat e Inter (licencia SIL OFL 1.1) se incluyen en `assets/fonts/` junto con su licencia.
