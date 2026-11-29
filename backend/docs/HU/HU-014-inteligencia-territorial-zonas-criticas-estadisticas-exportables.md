# HU-014: Inteligencia Territorial, Identificación de Zonas Críticas y Estadísticas Exportables

## 1. Metadatos
- **Código:** HU-014
- **Módulo:** Módulo 2: Reportes de Incidentes & Módulo 7: Administración y Estadísticas
- **Requerimientos Vinculados:** RF-16, RF-26, RF-39
- **Prioridad:** Media-Alta (Fase 2 y Fase 3)
- **Responsable:** Backend Core Team
- **Estado:** Aprobada y Especificada

## 2. Definición Estándar
Como Presidente de barrio, líder de barrio vecino o mando institucional policial,
quiero consultar indicadores analíticos, mapas de calor y correlaciones espacio-temporales que identifiquen zonas y horarios críticos a partir de reportes reiterados, y exportar reportes consolidados en formatos PDF y Excel,
para tomar decisiones estratégicas de patrullaje preventivo, sustentar gestiones ante el Municipio y coordinar la seguridad interbarrial con base en datos científicos.

## 3. Contexto de Negocio Justificado
La prevención situacional del delito requiere saber con precisión no solo qué ocurre, sino dónde y a qué horas se concentran los riesgos. Los líderes barriales frecuentemente acuden a audiencias municipales con impresiones subjetivas, lo que resta fuerza a sus reclamos. Este módulo suministra inteligencia de datos: calcula algoritmos de densidad de incidentes (hotspots), franjas horarias de mayor incidencia (ej. viernes de 19:00 a 22:00 en intersecciones viales) y genera informes ejecutivos listos para exportación formal (RF-39) e inteligencia compartida entre barrios aliados (RF-26).

## 4. Precondiciones
- El usuario solicitante debe tener rol de `PRESIDENTE`, `DIRECTIVA`, `AUTORIDAD` o `SUPERADMIN`.
- Deben existir reportes de incidentes registrados en el periodo seleccionado para que los cálculos estadísticos sean representativos.

## 5. Flujo Principal (Happy Path)
1. El directivo barrial o policía solicita el análisis de inteligencia territorial enviando una petición `GET /api/analytics/hotspots?sectorId=:id&period=MONTHLY&category=SEGURIDAD` (RF-16).
2. El motor backend ejecuta consultas agregadas espaciales agrupando coordenadas por cuadrantes y calculando la densidad por franja horaria.
3. El sistema retorna la matriz de zonas críticas con pesos de severidad, horas pico y recomendaciones preventivas.
4. Si el sector cuenta con barrios vinculados, el líder puede solicitar la vista interbarrial consolidada en `GET /api/interbarrial/stats/consolidated` (RF-26).
5. Para sustentar una reunión con el Alcalde o Comandante de Policía, el usuario solicita la exportación formal mediante `POST /api/analytics/reports/export` especificando `format: "PDF"` o `format: "EXCEL"` y el rango de fechas (RF-39).
6. El backend compila el informe con gráficos, tablas de frecuencia, mapa cartográfico y firma digital del barrio, retornando el documento binario o enlace de descarga.

## 6. Flujos Alternativos y Excepciones
- **FA-01 (Sin Incidentes en el Periodo):** Si no existen reportes registrados en el rango de fechas, el sistema retorna HTTP 200 con contadores en cero y mensaje indicando periodo sin novedades operativas.
- **FA-02 (Exportación de Rango Extenso):** Si el rango de fechas solicitado abarca más de 12 meses, el backend ejecuta la agregación optimizada mediante índices temporales y genera el archivo asíncronamente con un enlace temporal de descarga.
- **FA-03 (Filtro por Tipo de Incidente):** Los líderes pueden segmentar las estadísticas exclusivamente para temas de vialidad (baches, señalización) cuando la gestión sea con dependencias de movilidad.

## 7. Criterios de Aceptación (Gherkin Given-When-Then)
```gherkin
Escenario: Identificación de zonas y horarios críticos (RF-16)
  Dado que existen 15 reportes de robo concentrados en el parque central entre las 18:00 y las 21:00
  Cuando el usuario autorizado consulta "/api/analytics/hotspots?sectorId=sec-floresta-01"
  Entonces el sistema responde con código HTTP 200
  Y la respuesta identifica al "Parque Central" como zona crítica
  Y señala la franja de "18:00 - 21:00" como horario de mayor recurrencia.

Escenario: Generación de reporte estadístico exportable en PDF (RF-39)
  Dado que el Presidente requiere el balance mensual del barrio
  Cuando envía POST a "/api/analytics/reports/export" con formato "PDF"
  Entonces el backend responde con código HTTP 200
  Y entrega el archivo descargable con el balance consolidado y desglose de incidentes.

Escenario: Vista consolidada interbarrial para líderes de la red (RF-26)
  Dado que existen 3 barrios formalmente vinculados
  Cuando un líder consulta "/api/interbarrial/stats/consolidated"
  Entonces el sistema retorna indicadores unificados del circuito perimetral.
```

## 8. Reglas de Negocio e Invariantes
- **RN-39.1:** Los informes exportables son inalterables y llevan marca de agua con fecha y hora de emisión del servidor.
- **RN-26.1:** Las estadísticas interbarriales respetan el principio de no revelar datos nominativos ni identidades privadas de las víctimas.
- **RN-16.1:** Los cálculos de zonas críticas emplean agregaciones sobre coordenadas WGS84 para compatibilidad cartográfica universal.

## 9. Especificaciones de Interfaz y Contrato de API
### 9.1 Endpoint de Zonas y Horarios Críticos (RF-16)
- **Ruta:** `GET /api/analytics/hotspots?sectorId=:id`
- **Headers:** `Authorization: Bearer <token_autorizado>`
- **Response Exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "sectorId": "7a6a31ce-aeab-4274-afd9-a034d856b960",
    "totalIncidentsAnalyzed": 38,
    "topCriticalZones": [
      {
        "zoneName": "Intersección Av. Coruña y Calle Lugo",
        "latitude": -0.2104,
        "longitude": -78.4891,
        "incidentCount": 12,
        "primaryCategory": "SEGURIDAD",
        "peakHours": "19:00 - 22:00",
        "riskLevel": "ALTO"
      }
    ],
    "dayOfWeekDistribution": {
      "VIERNES": 14,
      "SABADO": 11,
      "DOMINGO": 5,
      "OTROS": 8
    }
  }
}
```

### 9.2 Endpoint de Exportación de Informes (RF-39)
- **Ruta:** `POST /api/analytics/reports/export`
- **Headers:** `Authorization: Bearer <token_directiva>`
- **Request Body:**
```json
{
  "sectorId": "7a6a31ce-aeab-4274-afd9-a034d856b960",
  "startDate": "2026-11-01T00:00:00.000Z",
  "endDate": "2026-11-30T23:59:59.000Z",
  "format": "PDF",
  "includeInterbarrialData": true
}
```
- **Response Exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "reportId": "rep-exp-2026-11-flor",
    "format": "PDF",
    "downloadUrl": "https://storage.barrioseguro.ec/reports/informe-seguridad-noviembre-2026.pdf",
    "totalIncidentsIncluded": 38,
    "generatedAt": "2026-11-28T19:30:00.000Z"
  },
  "message": "Informe consolidado generado exitosamente listo para presentación ante autoridades."
}
```

### 9.3 7 Estados UX para el Frontend Consumidor
1. **Initial / Idle:** Tablero analítico interactivo con selectores de fechas y categorías.
2. **Heatmap Loading:** Capa cartográfica con gradiente suave mostrando concentración de incidencias.
3. **Data Rendered:** Gráficos limpios de pastel y barras con métricas de resolución y tiempos de atención.
4. **Peak Hours Highlight:** Tarjeta sobria destacando las horas de mayor riesgo para patrullaje preventivo.
5. **Empty State:** "Sin suficientes incidentes en este periodo para determinar patrones estadísticos".
6. **Exporting Animation:** Barra de carga mientras se compila el archivo PDF/Excel en el servidor.
7. **Download Ready:** Botón directo para descargar o compartir el documento con la Policía Nacional.

## 10. Endpoints y Modelos de Base de Datos
### 10.1 Endpoints Involucrados
- `GET /api/analytics/hotspots` (RF-16)
- `GET /api/interbarrial/stats/consolidated` (RF-26)
- `POST /api/analytics/reports/export` (RF-39)
- `GET /api/dashboard/sector/:id`
- `GET /api/dashboard/global`

### 10.2 Modelos Prisma
- **`IncidentAlert`**: campos de fecha `createdAt`, coordenadas `latitude`, `longitude`, `urgency`, `category`, `status`.
- **`Sector`**: `id`, `name`, `code`, `centerLat`, `centerLng`.
- **`BarrioLink`**: vínculos para consultas consolidadas.

## 11. Pruebas y Validación con BD Real
- **Estrategia:** Pruebas contra PostgreSQL real validando consultas de agregación temporal y espacial.
- **Casos Validados:** Cálculo de incidentes por franja horaria y día de la semana; agregación de zonas críticas con cálculo de distancias; generación de métricas de exportación con rango de fechas.
- **Limpieza:** Ejecución automatizada y retiro de cualquier script temporal.
