import { IncidentCategory, IncidentSeverity, IncidentStatus, Prisma } from "@prisma/client";
import { prisma } from "../../config/database.js";
import { toPointFeatureCollection } from "../../utils/geo.utils.js";
import {
  Actor,
  isAuthority,
  isStaffOfSector,
  isSuperadmin,
  resolveSectorScope,
  requireSectorScope,
  AUTHORITY_ROLES
} from "../../utils/access.js";
import { badRequest, forbidden, notFound } from "../../utils/http-error.js";
import { audit } from "../../utils/audit.js";
import { pageArgs, pageMeta } from "../../utils/pagination.js";
import { UploadsService, signedFileUrl, uploadIdFromUrl } from "../uploads/uploads.service.js";
import { URGENCY_VALUES, VISIBILITY_VALUES } from "./incidents.schemas.js";

export const CLOSED_STATUSES: IncidentStatus[] = [
  IncidentStatus.RESUELTA,
  IncidentStatus.ATENDIDO,
  IncidentStatus.FALSA_ALARMA,
  IncidentStatus.CERRADO
];

const ANON = { id: "ANONIMO", firstName: "Vecino", lastName: "Anonimo", phone: null };

/** Categorias historicas aceptadas por compatibilidad con clientes anteriores */
const LEGACY_CATEGORIES: IncidentCategory[] = [
  IncidentCategory.ROBO_HURTO,
  IncidentCategory.SOSPECHOSO,
  IncidentCategory.DISTURBIO_ESCANDALO,
  IncidentCategory.VIOLENCIA,
  IncidentCategory.INFRAESTRUCTURA_DANADA,
  IncidentCategory.ACCIDENTE_TRANSITO,
  IncidentCategory.EMERGENCIA_MEDICA
];

async function hasAssignedDerivation(actor: Actor, incidentId: string) {
  const d = await prisma.incidentDerivation.findFirst({
    where: { incidentId, assignedAuthorityId: actor.userId },
    select: { id: true }
  });
  return !!d;
}

/** Acceso completo: dueño, superadmin, personal del sector o autoridad del sector / asignada */
async function hasFullAccess(actor: Actor, incident: { id: string; sectorId: string; reportedById: string }) {
  if (incident.reportedById === actor.userId) return true;
  if (isStaffOfSector(actor, incident.sectorId)) return true;
  if (isAuthority(actor)) {
    if (actor.sectorId === incident.sectorId) return true;
    return hasAssignedDerivation(actor, incident.id);
  }
  return false;
}

function evidenceWithSignedUrls(urls: string[]) {
  return urls.map((url) => {
    const id = uploadIdFromUrl(url);
    return id ? { url, fileId: id, ...signedFileUrl(id) } : { url };
  });
}

function approx(n: number) {
  // ~110 m de precision: ubicacion aproximada para quien no es dueño ni personal autorizado
  return Math.round(n * 1000) / 1000;
}

export class IncidentsService {
  static async getCatalog() {
    const items = await prisma.catalogItem.findMany({
      where: { type: { in: ["INCIDENT_CATEGORY", "INCIDENT_SEVERITY"] }, isActive: true },
      orderBy: [{ type: "asc" }, { sortOrder: "asc" }],
      select: { type: true, code: true, label: true, description: true, sortOrder: true }
    });
    return {
      categories: items.filter((i) => i.type === "INCIDENT_CATEGORY").map(({ type: _t, ...r }) => r),
      severities: items.filter((i) => i.type === "INCIDENT_SEVERITY").map(({ type: _t, ...r }) => r),
      urgencies: URGENCY_VALUES,
      visibilities: VISIBILITY_VALUES,
      legacyCategories: LEGACY_CATEGORIES,
      pendingDecision: "Catalogo por defecto (seccion 6). Editable por SUPERADMIN en /api/admin/catalogs"
    };
  }

  static async create(
    data: {
      sectorId?: string;
      category: IncidentCategory;
      severity: IncidentSeverity;
      urgency?: string;
      visibility?: string;
      title: string;
      description: string;
      latitude: number;
      longitude: number;
      addressReference: string;
      isAnonymous?: boolean;
      evidenceUrls?: string[];
    },
    actor: Actor,
    ip?: string
  ) {
    const sectorId = requireSectorScope(actor, data.sectorId);
    const sector = await prisma.sector.findUnique({ where: { id: sectorId } });
    if (!sector) throw notFound("Sector no encontrado");

    await UploadsService.assertOwnedUrls(actor, data.evidenceUrls);

    const year = new Date().getFullYear();
    let incident;
    for (let attempt = 0; attempt < 5; attempt++) {
      const countThisYear = await prisma.incidentAlert.count({ where: { code: { startsWith: `ALR-${year}-` } } });
      const code = `ALR-${year}-${(countThisYear + 1 + attempt).toString().padStart(4, "0")}`;
      try {
        incident = await prisma.incidentAlert.create({
          data: {
            sectorId,
            reportedById: actor.userId,
            code,
            category: data.category,
            severity: data.severity,
            urgency: data.urgency ?? "INFORMATIVO",
            visibility: data.visibility ?? "SOLO_BARRIO",
            title: data.title,
            description: data.description,
            latitude: data.latitude,
            longitude: data.longitude,
            addressReference: data.addressReference,
            isAnonymous: data.isAnonymous ?? false,
            evidenceUrls: data.evidenceUrls ?? [],
            status: IncidentStatus.EMITIDA
          },
          include: { reportedBy: { select: { id: true, firstName: true, lastName: true, phone: true } } }
        });
        break;
      } catch (err: any) {
        if (err?.code !== "P2002") throw err;
      }
    }
    if (!incident) throw { statusCode: 500, message: "No fue posible generar el codigo del aviso" };

    await audit(prisma, {
      sectorId,
      userId: actor.userId,
      action: "CREACION_AVISO",
      entity: "IncidentAlert",
      entityId: incident.id,
      ipAddress: ip,
      details: { code: incident.code, category: incident.category, severity: incident.severity }
    });

    return incident.isAnonymous ? { ...incident, reportedBy: ANON } : incident;
  }

  static async listMine(
    actor: Actor,
    q: { page: number; limit: number; search?: string; status?: IncidentStatus; category?: IncidentCategory; from?: string; to?: string }
  ) {
    const where: Prisma.IncidentAlertWhereInput = { reportedById: actor.userId };
    if (q.status) where.status = q.status;
    if (q.category) where.category = q.category;
    if (q.from || q.to) {
      where.createdAt = {};
      if (q.from) where.createdAt.gte = new Date(q.from);
      if (q.to) where.createdAt.lte = new Date(q.to);
    }
    if (q.search) {
      where.OR = [
        { title: { contains: q.search, mode: "insensitive" } },
        { code: { contains: q.search, mode: "insensitive" } },
        { description: { contains: q.search, mode: "insensitive" } }
      ];
    }
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total, openTotal, allMine] = await Promise.all([
      prisma.incidentAlert.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          code: true,
          title: true,
          category: true,
          severity: true,
          status: true,
          createdAt: true,
          updatedAt: true
        }
      }),
      prisma.incidentAlert.count({ where }),
      prisma.incidentAlert.count({ where: { reportedById: actor.userId, status: { notIn: CLOSED_STATUSES } } }),
      prisma.incidentAlert.count({ where: { reportedById: actor.userId } })
    ]);
    return {
      items: items.map((i) => ({ ...i, isOpen: !CLOSED_STATUSES.includes(i.status) })),
      totals: { open: openTotal, closed: allMine - openTotal, all: allMine },
      pagination: pageMeta(total, page, limit)
    };
  }

  static async listAll(
    actor: Actor,
    filters: { page: number; limit: number; sectorId?: string; category?: IncidentCategory; severity?: IncidentSeverity; status?: IncidentStatus }
  ) {
    const sectorId = resolveSectorScope(actor, filters.sectorId);
    const where: Prisma.IncidentAlertWhereInput = {};
    if (sectorId) where.sectorId = sectorId;
    if (filters.category) where.category = filters.category;
    if (filters.severity) where.severity = filters.severity;
    if (filters.status) where.status = filters.status;

    const privileged = isSuperadmin(actor) || (sectorId ? isStaffOfSector(actor, sectorId) : false) || isAuthority(actor);
    if (!privileged) {
      where.AND = [
        { OR: [{ reportedById: actor.userId }, { isValidated: true, visibility: { not: "SOLO_AUTORIDADES" } }] }
      ];
    }

    const { skip, take, page, limit } = pageArgs(filters);
    const [incidents, total] = await Promise.all([
      prisma.incidentAlert.findMany({
        where,
        skip,
        take,
        include: {
          sector: { select: { id: true, name: true, code: true } },
          reportedBy: { select: { id: true, firstName: true, lastName: true, phone: true } },
          updates: { take: 1, orderBy: { createdAt: "desc" }, select: { status: true, comment: true, createdAt: true } }
        },
        orderBy: { createdAt: "desc" }
      }),
      prisma.incidentAlert.count({ where })
    ]);

    const items = incidents.map((inc) => {
      const own = inc.reportedById === actor.userId;
      const base = inc.isAnonymous && !own ? { ...inc, reportedBy: ANON } : inc;
      if (privileged || own) return base;
      return {
        ...base,
        reportedBy: inc.isAnonymous ? ANON : { id: inc.reportedBy.id, firstName: inc.reportedBy.firstName, lastName: "", phone: null },
        latitude: approx(inc.latitude),
        longitude: approx(inc.longitude),
        evidenceUrls: []
      };
    });
    return { items, pagination: pageMeta(total, page, limit) };
  }

  static async getGeoJson(actor: Actor, filters: { sectorId?: string; severity?: IncidentSeverity; status?: IncidentStatus }) {
    const sectorId = resolveSectorScope(actor, filters.sectorId);
    const where: Prisma.IncidentAlertWhereInput = {};
    if (sectorId) where.sectorId = sectorId;
    if (filters.severity) where.severity = filters.severity;
    if (filters.status) where.status = filters.status;
    const privileged = isSuperadmin(actor) || (sectorId ? isStaffOfSector(actor, sectorId) : false) || isAuthority(actor);
    if (!privileged) {
      where.isValidated = true;
      where.visibility = { not: "SOLO_AUTORIDADES" };
    }

    const incidents = await prisma.incidentAlert.findMany({
      where,
      select: {
        id: true, code: true, category: true, severity: true, title: true, description: true,
        latitude: true, longitude: true, addressReference: true, status: true, createdAt: true
      }
    });

    const shaped = privileged ? incidents : incidents.map((i) => ({ ...i, latitude: approx(i.latitude), longitude: approx(i.longitude) }));
    return toPointFeatureCollection(shaped, (item) => ({
      code: item.code,
      category: item.category,
      severity: item.severity,
      title: item.title,
      description: item.description,
      addressReference: item.addressReference,
      status: item.status,
      createdAt: item.createdAt
    }));
  }

  static async getById(id: string, actor: Actor) {
    const incident = await prisma.incidentAlert.findUnique({
      where: { id },
      include: {
        sector: { select: { id: true, name: true, code: true, city: true } },
        reportedBy: { select: { id: true, firstName: true, lastName: true, phone: true } },
        updates: {
          include: { author: { select: { id: true, firstName: true, lastName: true, role: true } } },
          orderBy: { createdAt: "asc" }
        },
        derivations: {
          select: {
            id: true, authorityType: true, department: true, officialDocketNumber: true, priorityLevel: true,
            status: true, derivationDate: true, respondedAt: true, responseReport: true
          },
          orderBy: { derivationDate: "desc" }
        }
      }
    });
    if (!incident) throw notFound("Incidente no encontrado");

    const own = incident.reportedById === actor.userId;
    const full = isSuperadmin(actor) || (await hasFullAccess(actor, incident));

    if (!full) {
      const canSeeLimited =
        actor.sectorId === incident.sectorId && incident.isValidated && incident.visibility !== "SOLO_AUTORIDADES";
      if (!canSeeLimited) throw forbidden("No tiene acceso a este aviso");
    }

    const isOpen = !CLOSED_STATUSES.includes(incident.status);
    const reporter = incident.isAnonymous && !own ? ANON : incident.reportedBy;

    if (full) {
      return {
        ...incident,
        reportedBy: reporter,
        isOpen,
        accessLevel: "COMPLETO",
        evidence: evidenceWithSignedUrls(incident.evidenceUrls),
        history: incident.updates
      };
    }

    const { derivations: _d, updates, ...rest } = incident;
    return {
      ...rest,
      reportedBy: incident.isAnonymous ? ANON : { id: reporter.id, firstName: reporter.firstName, lastName: "", phone: null },
      latitude: approx(incident.latitude),
      longitude: approx(incident.longitude),
      locationPrecision: "APROXIMADA",
      evidenceUrls: [],
      evidence: [],
      isOpen,
      accessLevel: "LIMITADO",
      history: updates.map((u) => ({ id: u.id, status: u.status, comment: u.comment, createdAt: u.createdAt, author: { role: u.author.role } }))
    };
  }

  private static async assertCanManage(actor: Actor, incident: { id: string; sectorId: string }) {
    if (isStaffOfSector(actor, incident.sectorId)) return;
    if (isAuthority(actor) && (actor.sectorId === incident.sectorId || (await hasAssignedDerivation(actor, incident.id)))) return;
    throw forbidden("No puede gestionar avisos de otro sector o no asignados");
  }

  static async updateStatus(
    id: string,
    data: { status: IncidentStatus; comment: string; officerBadge?: string },
    actor: Actor,
    ip?: string
  ) {
    const incident = await prisma.incidentAlert.findUnique({ where: { id } });
    if (!incident) throw notFound("Incidente no encontrado");
    await IncidentsService.assertCanManage(actor, incident);

    return prisma.$transaction(async (tx) => {
      const updatedIncident = await tx.incidentAlert.update({
        where: { id },
        data: { status: data.status },
        include: { sector: true }
      });
      const updateLog = await tx.incidentUpdate.create({
        data: { incidentId: id, authorId: actor.userId, status: data.status, comment: data.comment, officerBadge: data.officerBadge },
        include: { author: { select: { id: true, firstName: true, lastName: true, role: true } } }
      });
      await audit(tx, {
        sectorId: incident.sectorId,
        userId: actor.userId,
        action: "CAMBIO_ESTADO_AVISO",
        entity: "IncidentAlert",
        entityId: id,
        ipAddress: ip,
        details: { from: incident.status, to: data.status }
      });
      return { incident: updatedIncident, updateLog };
    });
  }

  static async addUpdate(id: string, data: { comment: string; status?: IncidentStatus; officerBadge?: string }, actor: Actor) {
    const incident = await prisma.incidentAlert.findUnique({ where: { id } });
    if (!incident) throw notFound("Incidente no encontrado");

    const own = incident.reportedById === actor.userId;
    const canManage = isStaffOfSector(actor, incident.sectorId) ||
      (isAuthority(actor) && (actor.sectorId === incident.sectorId || (await hasAssignedDerivation(actor, incident.id))));
    if (!own && !canManage) throw forbidden("No puede comentar avisos ajenos");
    if (data.status && !canManage) throw forbidden("Solo personal autorizado puede cambiar el estado");

    const currentStatus = data.status || incident.status;
    return prisma.$transaction(async (tx) => {
      if (data.status && data.status !== incident.status) {
        await tx.incidentAlert.update({ where: { id }, data: { status: data.status } });
      }
      return tx.incidentUpdate.create({
        data: { incidentId: id, authorId: actor.userId, status: currentStatus, comment: data.comment, officerBadge: data.officerBadge },
        include: { author: { select: { id: true, firstName: true, lastName: true, role: true } } }
      });
    });
  }

  static async getPendingValidation(actor: Actor, sectorId?: string) {
    const scope = resolveSectorScope(actor, sectorId);
    const where: Prisma.IncidentAlertWhereInput = { isValidated: false };
    if (scope) where.sectorId = scope;
    return prisma.incidentAlert.findMany({
      where,
      include: {
        reportedBy: { select: { id: true, firstName: true, lastName: true, phone: true } },
        sector: { select: { id: true, name: true, code: true } }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  static async validateIncident(id: string, actor: Actor, data: { isValidated: boolean; validationNotes?: string }, ip?: string) {
    const incident = await prisma.incidentAlert.findUnique({ where: { id } });
    if (!incident) throw notFound("Incidente no encontrado");
    if (!isStaffOfSector(actor, incident.sectorId)) throw forbidden("Solo la directiva del sector puede moderar este aviso");

    const updated = await prisma.incidentAlert.update({
      where: { id },
      data: {
        isValidated: data.isValidated,
        validatedAt: new Date(),
        validatedById: actor.userId,
        validationNotes: data.validationNotes,
        status: data.isValidated ? IncidentStatus.EN_REVISION : IncidentStatus.CERRADO,
        isFalseAlarm: !data.isValidated
      }
    });

    await audit(prisma, {
      sectorId: incident.sectorId,
      userId: actor.userId,
      action: data.isValidated ? "VALIDACION_REPORTE" : "RECHAZO_REPORTE_FALSA_ALARMA",
      entity: "IncidentAlert",
      entityId: id,
      ipAddress: ip,
      details: { isValidated: data.isValidated, notes: data.validationNotes }
    });
    return updated;
  }

  static async createDerivation(
    incidentId: string,
    actor: Actor,
    data: {
      authorityType: string;
      department?: string;
      officialDocketNumber: string;
      priorityLevel?: string;
      contactEmail?: string;
      instructions?: string;
      assignedAuthorityUserId?: string;
    },
    ip?: string
  ) {
    const incident = await prisma.incidentAlert.findUnique({ where: { id: incidentId } });
    if (!incident) throw notFound("Incidente no encontrado");
    if (!isStaffOfSector(actor, incident.sectorId)) throw forbidden("Solo la directiva del sector puede derivar este aviso");

    // Autoridad asignada: explicita, o la cuenta de autoridad cuyo correo coincide con contactEmail
    let assignedAuthorityId: string | null = null;
    if (data.assignedAuthorityUserId) {
      const authority = await prisma.user.findFirst({
        where: { id: data.assignedAuthorityUserId, role: { in: AUTHORITY_ROLES }, isActive: true }
      });
      if (!authority) throw badRequest("assignedAuthorityUserId debe ser una cuenta activa con rol de autoridad");
      assignedAuthorityId = authority.id;
    } else if (data.contactEmail) {
      const authority = await prisma.user.findFirst({
        where: { email: data.contactEmail, role: { in: AUTHORITY_ROLES }, isActive: true },
        select: { id: true }
      });
      assignedAuthorityId = authority?.id ?? null;
    }

    return prisma.$transaction(async (tx) => {
      const dev = await tx.incidentDerivation.create({
        data: {
          incidentId,
          sectorId: incident.sectorId,
          derivedById: actor.userId,
          authorityType: data.authorityType,
          department: data.department,
          officialDocketNumber: data.officialDocketNumber,
          priorityLevel: data.priorityLevel ?? "MEDIA",
          contactEmail: data.contactEmail,
          instructions: data.instructions,
          assignedAuthorityId,
          status: "DERIVADO"
        }
      });
      await tx.incidentAlert.update({ where: { id: incidentId }, data: { status: IncidentStatus.DERIVADO } });
      await tx.incidentUpdate.create({
        data: {
          incidentId,
          authorId: actor.userId,
          status: IncidentStatus.DERIVADO,
          comment: `Derivado formalmente a ${data.authorityType}. Oficio: ${data.officialDocketNumber}`
        }
      });
      await audit(tx, {
        sectorId: incident.sectorId,
        userId: actor.userId,
        action: "DERIVACION_AUTORIDAD",
        entity: "IncidentDerivation",
        entityId: dev.id,
        ipAddress: ip,
        details: { docket: data.officialDocketNumber, authority: data.authorityType, assignedAuthorityId }
      });
      return dev;
    });
  }

  static async getDerivations(incidentId: string, actor: Actor) {
    const incident = await prisma.incidentAlert.findUnique({ where: { id: incidentId } });
    if (!incident) throw notFound("Incidente no encontrado");
    if (!isSuperadmin(actor) && !(await hasFullAccess(actor, incident))) throw forbidden("No tiene acceso a este aviso");
    return prisma.incidentDerivation.findMany({ where: { incidentId }, orderBy: { derivationDate: "desc" } });
  }
}
