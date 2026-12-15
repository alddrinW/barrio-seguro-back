# Arquitectura del Sistema - Barrio Seguro Backend
## Sistema de Reportes Interbarrial y Gestión Comunitaria

---

## 1. Visión Arquitectónica y Principios Rectores
**Barrio Seguro Backend** está diseñado bajo los principios de **Clean Architecture** y **Layered Architecture (Arquitectura en Capas)** modular, desacoplada y fuertemente tipada sobre Node.js 22 LTS y TypeScript 5.8:

```
Clientes (App Móvil / Portal Web / Sistemas de Autoridades)
                     │
                     ▼
             [ Capa Perimetral ]
   (Helmet, CORS, Morgan Logger, Body Parsers 10MB)
                     │
                     ▼
          [ Capa de Enrutamiento ]
       (/api/v1 Global Dispatcher)
                     │
                     ▼
         [ Capa de Interceptores ]
  (JWT Auth, RBAC Guards, Zod Schema Validators, Error Handler)
                     │
                     ▼
       [ Controladores de Negocio ]
  (Manejo de peticiones HTTP, DTOs y respuestas JSend normalizadas)
                     │
                     ▼
         [ Servicios de Dominio ]
  (Lógica de negocio pura, cálculo espacial Haversine, reglas de negocio e invariantes)
                     │
                     ▼
      [ Acceso a Datos / Prisma ORM ]
   (Consultas tipadas, transacciones atómicas, agregaciones espaciales)
                     │
                     ▼
          [ PostgreSQL 18 Cluster ]
```

---

## 2. Estructura Modular de Directorios del Backend
```
backend/
├── prisma/
│   ├── schema.prisma                  # Modelo relacional de datos completo
│   ├── seed.ts                        # Semillas con datos verídicos de negocio
│   └── migrations/                    # Historial de migraciones SQL
├── src/
│   ├── config/                        # Entorno tipado con Zod y cliente singleton Prisma
│   │   ├── env.ts
│   │   └── database.ts
│   ├── middlewares/                   # Interceptores de autenticación y seguridad
│   │   ├── auth.middleware.ts         # Validación JWT y guards de roles (RBAC)
│   │   ├── validate.middleware.ts     # Validador de schemas Zod
│   │   └── error.middleware.ts        # Manejador centralizado de excepciones HTTP
│   ├── modules/                       # Módulos de dominio desacoplados
│   │   ├── auth/                      # Login, perfil, traspaso de presidencia e invitaciones
│   │   ├── sectors/                   # Barrios, sectores, límites GeoJSON y capacidad familiar
│   │   ├── users/                     # Padrón vecinal, censo familiar y aprobación de pertenencia
│   │   ├── incidents/                 # Reportes, validación directiva, estados y derivaciones
│   │   ├── emergencies/               # Botón de pánico, despacho multicanal y escalamiento
│   │   ├── interbarrial/              # Convenios bilaterales, alertas compartidas y chat entre líderes
│   │   ├── care/                      # Personas vulnerables, casas vacías y violencia intrafamiliar
│   │   ├── community/                 # Asambleas, calendario, votaciones (1 voto/vecino) y obras
│   │   ├── admin/                     # Moderación directiva, sanciones disciplinarias y auditoría
│   │   ├── analytics/                 # Zonas críticas, mapas de calor y exportación PDF/Excel
│   │   ├── pois/                      # Puntos de interés y directorio de auxilio OpenStreetMap
│   │   └── dashboard/                 # Métricas consolidadas sectoriales y globales
│   ├── routes/                        # Registro y despacho unificado de rutas de la API
│   ├── utils/                         # Geometría Haversine, GeoJSON RFC 7946, respuestas JSend
│   ├── swagger/                       # Especificación OpenAPI 3.0.3 interactiva
│   ├── app.ts                         # Ensamblado perimetral y middlewares globales
│   └── server.ts                      # Arranque del listener HTTP y control de señales
├── docs/                              # Documentación técnica integral
│   ├── requirements/                  # Requisitos V1 transcritos y especificación técnica
│   │   ├── REQUISITOS_V1.md           # Transcripción fiel del documento del usuario
│   │   └── REQUIREMENTS.md            # Especificación técnica exhaustiva
│   ├── HU/                            # Batería de 14 Historias de Usuario con 11 secciones
│   ├── documentacion/                 # Documentación técnica completa (DOCUMENTATION.md)
│   ├── docs_backend/                  # Reporte técnico de ingeniería backend
│   └── backlog.md                     # Backlog maestro y matriz de trazabilidad 42 RFs
├── test/                              # Suite de pruebas E2E contra PostgreSQL real
├── tsconfig.json                      # Configuración de compilador TypeScript
└── package.json                       # Manifiesto de dependencias y scripts
```

---

## 3. Gobernanza de Roles y Permisos (RBAC)
1. **`SUPERADMIN`**: Gestión técnica global, alta de barrios y auditoría del cluster.
2. **`PRESIDENTE`**: Validación de miembros, moderación de reportes, alianzas interbarriales, traspaso institucional de mando, derivación oficial y sanciones.
3. **`DIRECTIVA`**: Revisión de reportes ordinarios, acceso al registro reservado de personas vulnerables, convocatorias barriales y apoyo a rondas preventivas.
4. **`VECINO_VERIFICADO`**: Emisión de reportes, botón de pánico de emergencia, participación en asambleas, derecho a 1 voto en consultas y respaldo a peticiones de infraestructura.
5. **`COLABORADOR_EXTERNO`**: Lectura de avisos públicos y eventos sin derecho a voto ni acceso a módulos reservados.
6. **`AUTORIDAD`**: Atención de casos derivados institucionalmente y consumo de la API externa vía `X-API-KEY`.
