import { IncidentStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/database.js";
import { Actor, isSuperadmin } from "../../utils/access.js";
import { conflict, notFound } from "../../utils/http-error.js";
import { audit } from "../../utils/audit.js";
import { pageArgs, pageMeta } from "../../utils/pagination.js";
import { paginationQuery } from "../../utils/pagination.js";

export const authorityResponseSchema = z.object({
  interventionStatus: z.string().trim().min(3).max(40).regex(/^[A-Z_]+$/, "Use MAYUSCULAS_CON_GUIONES_BAJOS").optional(),
  officialReport: z.string().trim().min(10, "El informe oficial es obligatorio (minimo 10 caracteres)").max(5000),
  officerInCharge: z.string().trim().min(3).max(120).optional()
});

export const authorityListQuerySchema = z.object({
  ...paginationQuery,
  status: z.string().max(40).optional(),
  pendingOnly: z.enum(["true", "false"]).optional()
});

export const docketParamSchema = z.object({ docket: z.string().trim().min(3).max(80) });

const incidentSelect = {
  id: true, code: true, category: true, severity: true, title: true, description: true,
  latitude: true, longitude: true, addressReference: true, status: true, createdAt: true, evidenceUrls: true
} satisfies Prisma.IncidentAlertSelect;

/**
 * Reglas compartidas por la API externa (X-API-KEY) y la vista web de autoridades (JWT).
 */
export class AuthorityService {
  static async listAssigned(actor: Actor, q: { page: number; limit: number; status?: string; pendingOnly?: string }) {
    const where: Prisma.IncidentDerivationWhereInput = isSuperadmin(actor) ? {} : { assignedAuthorityId: actor.userId };
    if (q.status) where.status = q.status;
    if (q.pendingOnly === "true") where.respondedAt = null;
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.incidentDerivation.findMany({
        where, skip, take, orderBy: { derivationDate: "desc" },
        include: { incident: { select: incidentSelect } }
      }),
      prisma.incidentDerivation.count({ where })
    ]);
    return { items, pagination: pageMeta(total, page, limit) };
  }

  static async respond(
    derivationWhere: Prisma.IncidentDerivationWhereInput,
    data: { interventionStatus?: string; officialReport: string; officerInCharge?: string },
    source: { channel: "API_EXTERNA" | "PORTAL_AUTORIDAD"; userId?: string; ip?: string }
  ) {
    const derivation = await prisma.incidentDerivation.findFirst({ where: derivationWhere });
    if (!derivation) throw notFound("Expediente o radicado de derivacion no encontrado");
    if (derivation.respondedAt) throw conflict("El expediente ya tiene una respuesta oficial registrada");

    return prisma.$transaction(async (tx) => {
      const dev = await tx.incidentDerivation.update({
        where: { id: derivation.id },
        data: {
          responseReport: data.officialReport,
          respondedAt: new Date(),
          respondedById: source.userId ?? null,
          officerInCharge: data.officerInCharge,
          status: data.interventionStatus || "ATENDIDO"
        }
      });
      await tx.incidentAlert.update({ where: { id: derivation.incidentId }, data: { status: IncidentStatus.ATENDIDO } });
      if (source.userId) {
        await tx.incidentUpdate.create({
          data: {
            incidentId: derivation.incidentId,
            authorId: source.userId,
            status: IncidentStatus.ATENDIDO,
            comment: `Respuesta oficial (${dev.status}): ${data.officialReport.slice(0, 500)}`,
            officerBadge: data.officerInCharge
          }
        });
      }
      await audit(tx, {
        sectorId: derivation.sectorId,
        userId: source.userId ?? null,
        action: source.channel === "API_EXTERNA" ? "RESPUESTA_OFICIAL_AUTORIDAD_API" : "RESPUESTA_OFICIAL_AUTORIDAD_PORTAL",
        entity: "IncidentDerivation",
        entityId: dev.id,
        ipAddress: source.ip,
        details: { docket: derivation.officialDocketNumber, officer: data.officerInCharge, status: dev.status }
      });
      return dev;
    });
  }
}
