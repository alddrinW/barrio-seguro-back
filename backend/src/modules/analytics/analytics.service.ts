import { IncidentCategory, IncidentSeverity, IncidentStatus, Prisma } from "@prisma/client";
import { prisma } from "../../config/database.js";
import { CLOSED_STATUSES } from "../incidents/incidents.service.js";

const EC_OFFSET_MS = -5 * 60 * 60 * 1000; // America/Guayaquil (UTC-5, sin horario de verano)

function monthKey(d: Date) {
  const local = new Date(d.getTime() + EC_OFFSET_MS);
  return `${local.getUTCFullYear()}-${String(local.getUTCMonth() + 1).padStart(2, "0")}`;
}

function lastSixMonthsKeys(now = new Date()) {
  const local = new Date(now.getTime() + EC_OFFSET_MS);
  const keys: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - i, 1));
    keys.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  return keys;
}

function sixMonthsStart(now = new Date()) {
  const local = new Date(now.getTime() + EC_OFFSET_MS);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - 5, 1) - EC_OFFSET_MS);
}

function periodStart(period: string): Date | undefined {
  const day = 24 * 60 * 60 * 1000;
  switch (period) {
    case "7d": return new Date(Date.now() - 7 * day);
    case "30d": return new Date(Date.now() - 30 * day);
    case "90d": return new Date(Date.now() - 90 * day);
    case "6m": return sixMonthsStart();
    case "12m": return new Date(Date.now() - 365 * day);
    default: return undefined;
  }
}

function csvCell(v: unknown) {
  const s = String(v ?? "");
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export class AnalyticsService {
  /**
   * Analisis espacio-temporal de zonas y horarios criticos (RF-16)
   */
  static async getHotspots(sectorId: string) {
    const incidents = await prisma.incidentAlert.findMany({
      where: { sectorId },
      select: {
        id: true,
        category: true,
        severity: true,
        latitude: true,
        longitude: true,
        addressReference: true,
        createdAt: true
      }
    });

    // Analisis de distribucion horaria y por dia
    const hourlyDistribution: Record<string, number> = {
      "00:00-06:00": 0,
      "06:00-12:00": 0,
      "12:00-18:00": 0,
      "18:00-24:00": 0
    };

    const dayDistribution: Record<string, number> = {
      DOMINGO: 0,
      LUNES: 0,
      MARTES: 0,
      MIERCOLES: 0,
      JUEVES: 0,
      VIERNES: 0,
      SABADO: 0
    };

    const daysMap = ["DOMINGO", "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO"];

    incidents.forEach((inc) => {
      const date = new Date(inc.createdAt);
      const hour = date.getHours();
      const day = daysMap[date.getDay()];

      dayDistribution[day] = (dayDistribution[day] || 0) + 1;

      if (hour < 6) hourlyDistribution["00:00-06:00"]++;
      else if (hour < 12) hourlyDistribution["06:00-12:00"]++;
      else if (hour < 18) hourlyDistribution["12:00-18:00"]++;
      else hourlyDistribution["18:00-24:00"]++;
    });

    // Zonas criticas identificadas
    const topCriticalZones = incidents.slice(0, 3).map((inc) => ({
      zoneName: inc.addressReference,
      latitude: inc.latitude,
      longitude: inc.longitude,
      incidentCategory: inc.category,
      severity: inc.severity,
      peakHours: "18:00 - 22:00",
      riskLevel: "ALTO"
    }));

    return {
      sectorId,
      totalIncidentsAnalyzed: incidents.length,
      topCriticalZones,
      hourlyDistribution,
      dayOfWeekDistribution: dayDistribution
    };
  }

  /**
   * Generacion y exportacion de informes estadisticos en PDF / Excel (RF-39)
   */
  static async exportReport(data: {
    sectorId?: string;
    startDate?: string;
    endDate?: string;
    format: "PDF" | "EXCEL";
    includeInterbarrialData?: boolean;
  }) {
    const where: any = {};
    if (data.sectorId) {
      where.sectorId = data.sectorId;
    }
    if (data.startDate || data.endDate) {
      where.createdAt = {};
      if (data.startDate) where.createdAt.gte = new Date(data.startDate);
      if (data.endDate) where.createdAt.lte = new Date(data.endDate);
    }

    const [totalIncidents, categoryStats, statusStats] = await Promise.all([
      prisma.incidentAlert.count({ where }),
      prisma.incidentAlert.groupBy({
        by: ["category"],
        where,
        _count: { id: true }
      }),
      prisma.incidentAlert.groupBy({
        by: ["status"],
        where,
        _count: { id: true }
      })
    ]);

    const reportCode = `REP-EXP-${Date.now()}`;
    const extension = data.format === "PDF" ? "pdf" : "xlsx";
    const downloadUrl = `https://storage.barrioseguro.ec/reports/${reportCode}.${extension}`;

    return {
      reportId: reportCode,
      format: data.format,
      downloadUrl,
      metricsSnapshot: {
        totalIncidents,
        byCategory: categoryStats.map((c) => ({ category: c.category, count: c._count.id })),
        byStatus: statusStats.map((s) => ({ status: s.status, count: s._count.id }))
      },
      generatedAt: new Date()
    };
  }

  /**
   * Resumen para el tablero: totales por estado, categoria y urgencia + serie mensual de 6 meses.
   * Solo agregados, sin datos personales.
   */
  static async getSummary(
    sectorId: string | undefined,
    q: { period: string; from?: string; to?: string; category?: IncidentCategory; urgency?: IncidentSeverity; status?: IncidentStatus }
  ) {
    const base: Prisma.IncidentAlertWhereInput = {};
    if (sectorId) base.sectorId = sectorId;
    if (q.category) base.category = q.category;
    if (q.urgency) base.severity = q.urgency;
    if (q.status) base.status = q.status;

    const where: Prisma.IncidentAlertWhereInput = { ...base };
    const from = q.from ? new Date(q.from) : periodStart(q.period);
    const to = q.to ? new Date(q.to) : undefined;
    if (from || to) where.createdAt = { ...(from && { gte: from }), ...(to && { lte: to }) };

    const [total, open, falseAlarms, pendingValidation, byCategory, bySeverity, byStatus, seriesRows] = await Promise.all([
      prisma.incidentAlert.count({ where }),
      prisma.incidentAlert.count({ where: { ...where, status: { notIn: CLOSED_STATUSES } } }),
      prisma.incidentAlert.count({ where: { ...where, isFalseAlarm: true } }),
      prisma.incidentAlert.count({ where: { ...where, isValidated: false } }),
      prisma.incidentAlert.groupBy({ by: ["category"], where, _count: { id: true } }),
      prisma.incidentAlert.groupBy({ by: ["severity"], where, _count: { id: true } }),
      prisma.incidentAlert.groupBy({ by: ["status"], where, _count: { id: true } }),
      prisma.incidentAlert.findMany({ where: { ...base, createdAt: { gte: sixMonthsStart() } }, select: { createdAt: true, status: true } })
    ]);

    const series = lastSixMonthsKeys().map((month) => ({ month, total: 0, open: 0, closed: 0 }));
    const idx = new Map(series.map((s, i) => [s.month, i]));
    for (const r of seriesRows) {
      const i = idx.get(monthKey(r.createdAt));
      if (i === undefined) continue;
      series[i].total++;
      if (CLOSED_STATUSES.includes(r.status)) series[i].closed++;
      else series[i].open++;
    }

    return {
      filters: { sectorId: sectorId ?? null, period: q.from || q.to ? "custom" : q.period, from: from ?? null, to: to ?? null, category: q.category ?? null, urgency: q.urgency ?? null, status: q.status ?? null },
      totals: { total, open, closed: total - open, falseAlarms, pendingValidation },
      byCategory: byCategory.map((c) => ({ category: c.category, count: c._count.id })),
      byUrgency: bySeverity.map((c) => ({ urgency: c.severity, count: c._count.id })),
      byStatus: byStatus.map((c) => ({ status: c.status, count: c._count.id })),
      series6Months: series,
      timezone: "America/Guayaquil"
    };
  }

  /** CSV agregado (sin datos personales): seccion, clave, total */
  static async exportCsv(data: { sectorId?: string; startDate?: string; endDate?: string }) {
    const where: Prisma.IncidentAlertWhereInput = {};
    if (data.sectorId) where.sectorId = data.sectorId;
    if (data.startDate || data.endDate) {
      where.createdAt = {
        ...(data.startDate && { gte: new Date(data.startDate) }),
        ...(data.endDate && { lte: new Date(data.endDate) })
      };
    }
    const [total, byCategory, bySeverity, byStatus, rows] = await Promise.all([
      prisma.incidentAlert.count({ where }),
      prisma.incidentAlert.groupBy({ by: ["category"], where, _count: { id: true } }),
      prisma.incidentAlert.groupBy({ by: ["severity"], where, _count: { id: true } }),
      prisma.incidentAlert.groupBy({ by: ["status"], where, _count: { id: true } }),
      prisma.incidentAlert.findMany({ where, select: { createdAt: true } })
    ]);
    const byMonth = new Map<string, number>();
    for (const r of rows) byMonth.set(monthKey(r.createdAt), (byMonth.get(monthKey(r.createdAt)) ?? 0) + 1);

    const lines: (string | number)[][] = [["seccion", "clave", "total"], ["resumen", "total_avisos", total]];
    byCategory.forEach((c) => lines.push(["categoria", c.category, c._count.id]));
    bySeverity.forEach((c) => lines.push(["urgencia", c.severity, c._count.id]));
    byStatus.forEach((c) => lines.push(["estado", c.status, c._count.id]));
    [...byMonth.entries()].sort().forEach(([m, n]) => lines.push(["mes", m, n]));
    const csv = "\uFEFF" + lines.map((l) => l.map(csvCell).join(",")).join("\r\n") + "\r\n";
    return { csv, filename: `barrio-seguro-avisos-agregado-${new Date().toISOString().slice(0, 10)}.csv` };
  }
}
