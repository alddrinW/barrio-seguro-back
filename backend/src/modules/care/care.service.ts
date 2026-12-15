import { Prisma, Role, VerificationStatus } from "@prisma/client";
import { prisma } from "../../config/database.js";
import {
  Actor,
  AUTHORITY_ROLES,
  isPresidentOfSector,
  isStaffOfSector,
  isSuperadmin,
  requireSectorScope,
  resolveSectorScope
} from "../../utils/access.js";
import { badRequest, conflict, forbidden, notFound } from "../../utils/http-error.js";
import { audit } from "../../utils/audit.js";
import { normalizeEcuadorPhone } from "../../utils/phone.js";
import { pageArgs, pageMeta } from "../../utils/pagination.js";

function phoneOr400(raw: string) {
  const n = normalizeEcuadorPhone(raw);
  if (!n) throw badRequest("Telefono invalido. Use un numero ecuatoriano (09XXXXXXXX o +593...)");
  return n;
}

function withContactState<T extends { expiresAt: Date | null; status: string }>(c: T) {
  const isExpired = !!c.expiresAt && c.expiresAt <= new Date();
  return { ...c, isExpired, isActive: c.status === "APROBADO" && !isExpired };
}

async function loadPersonInScope(actor: Actor, personId: string) {
  const person = await prisma.vulnerablePerson.findUnique({ where: { id: personId } });
  if (!person || (!isSuperadmin(actor) && person.sectorId !== actor.sectorId)) {
    throw notFound("Registro no encontrado o no pertenece a su sector");
  }
  return person;
}

export class CareService {
  // ---------------- Personas vulnerables (registro reservado) ----------------
  static async createVulnerablePerson(actor: Actor, data: any, ip?: string) {
    const sectorId = requireSectorScope(actor, data.sectorId);
    if (!data.hasInformedConsent) {
      throw { statusCode: 422, message: "El consentimiento informado es obligatorio para registrar a una persona vulnerable (RN-11)" };
    }
    const person = await prisma.vulnerablePerson.create({
      data: {
        sectorId,
        fullName: data.fullName,
        nationalId: data.nationalId,
        age: data.age,
        conditionType: data.conditionType,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        careNotes: data.careNotes,
        hasInformedConsent: data.hasInformedConsent,
        registeredById: actor.userId,
        supportContacts: {
          create: (data.supportContacts ?? []).map((c: any) => ({
            name: c.name,
            phone: normalizeEcuadorPhone(c.phone) ?? c.phone,
            relationship: c.relationship,
            isPrimary: c.isPrimary ?? false,
            status: "APROBADO",
            approvedById: actor.userId,
            approvedAt: new Date(),
            createdById: actor.userId
          }))
        }
      },
      include: { supportContacts: true }
    });
    await audit(prisma, {
      sectorId, userId: actor.userId, action: "REGISTRO_PERSONA_VULNERABLE", entity: "VulnerablePerson", entityId: person.id, ipAddress: ip,
      details: { conditionType: data.conditionType, hasConsent: true }
    });
    return person;
  }

  static async listVulnerablePersons(actor: Actor, sectorId?: string) {
    const scope = resolveSectorScope(actor, sectorId);
    const list = await prisma.vulnerablePerson.findMany({
      where: scope ? { sectorId: scope } : {},
      include: { supportContacts: true },
      orderBy: { createdAt: "desc" }
    });
    return list.map((p) => ({ ...p, supportContacts: p.supportContacts.map(withContactState) }));
  }

  static async getVulnerablePersonById(actor: Actor, id: string) {
    const person = await prisma.vulnerablePerson.findFirst({
      where: isSuperadmin(actor) ? { id } : { id, sectorId: actor.sectorId },
      include: { supportContacts: { orderBy: { createdAt: "asc" } } }
    });
    if (!person) throw notFound("Registro no encontrado o no pertenece a su sector");
    return { ...person, supportContacts: person.supportContacts.map(withContactState) };
  }

  // ---------------- Contactos de apoyo con alcance, vencimiento y aprobacion ----------------
  static async addSupportContact(actor: Actor, personId: string, data: any, ip?: string) {
    const person = await loadPersonInScope(actor, personId);
    if (data.expiresAt && new Date(data.expiresAt) <= new Date()) throw badRequest("El vencimiento debe ser una fecha futura");
    const autoApprove = isPresidentOfSector(actor, person.sectorId);
    const contact = await prisma.vulnerableSupportContact.create({
      data: {
        vulnerablePersonId: person.id,
        name: data.name,
        phone: phoneOr400(data.phone),
        relationship: data.relationship,
        isPrimary: data.isPrimary ?? false,
        accessScope: data.accessScope,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        status: autoApprove ? "APROBADO" : "PENDIENTE_APROBACION",
        approvedById: autoApprove ? actor.userId : null,
        approvedAt: autoApprove ? new Date() : null,
        createdById: actor.userId
      }
    });
    await audit(prisma, {
      sectorId: person.sectorId, userId: actor.userId, action: "ALTA_CONTACTO_APOYO", entity: "VulnerableSupportContact", entityId: contact.id, ipAddress: ip,
      details: { vulnerablePersonId: person.id, accessScope: contact.accessScope, status: contact.status }
    });
    return withContactState(contact);
  }

  static async updateSupportContact(actor: Actor, personId: string, contactId: string, data: any, ip?: string) {
    const person = await loadPersonInScope(actor, personId);
    const contact = await prisma.vulnerableSupportContact.findFirst({ where: { id: contactId, vulnerablePersonId: person.id } });
    if (!contact) throw notFound("Contacto no encontrado");

    const { approve, ...fields } = data;
    const update: Prisma.VulnerableSupportContactUpdateInput = { ...fields };
    if (fields.phone) update.phone = phoneOr400(fields.phone);
    if (fields.expiresAt !== undefined) {
      if (fields.expiresAt && new Date(fields.expiresAt) <= new Date()) throw badRequest("El vencimiento debe ser una fecha futura");
      update.expiresAt = fields.expiresAt ? new Date(fields.expiresAt) : null;
    }
    const isPresident = isPresidentOfSector(actor, person.sectorId);
    if (approve) {
      if (!isPresident) throw forbidden("Solo la presidencia del sector puede aprobar contactos");
      if (contact.status === "APROBADO") throw conflict("El contacto ya esta aprobado");
      Object.assign(update, { status: "APROBADO", approvedById: actor.userId, approvedAt: new Date() });
    } else if (Object.keys(fields).length && !isPresident && contact.status === "APROBADO") {
      // Un cambio hecho por la directiva vuelve a requerir aprobacion
      Object.assign(update, { status: "PENDIENTE_APROBACION", approvedById: null, approvedAt: null });
    }
    const updated = await prisma.vulnerableSupportContact.update({ where: { id: contactId }, data: update });
    await audit(prisma, {
      sectorId: person.sectorId, userId: actor.userId, action: approve ? "APROBACION_CONTACTO_APOYO" : "EDICION_CONTACTO_APOYO",
      entity: "VulnerableSupportContact", entityId: contactId, ipAddress: ip, details: { fields: Object.keys(fields), status: updated.status }
    });
    return withContactState(updated);
  }

  static async deleteSupportContact(actor: Actor, personId: string, contactId: string, ip?: string) {
    const person = await loadPersonInScope(actor, personId);
    const contact = await prisma.vulnerableSupportContact.findFirst({ where: { id: contactId, vulnerablePersonId: person.id } });
    if (!contact) throw notFound("Contacto no encontrado");
    await prisma.vulnerableSupportContact.delete({ where: { id: contactId } });
    await audit(prisma, {
      sectorId: person.sectorId, userId: actor.userId, action: "BAJA_CONTACTO_APOYO", entity: "VulnerableSupportContact", entityId: contactId, ipAddress: ip,
      details: { vulnerablePersonId: person.id }
    });
    return { id: contactId, deleted: true };
  }

  // ---------------- Solicitudes de ayuda ----------------
  static async createHelpRequest(actor: Actor, data: any, ip?: string) {
    if (data.vulnerablePersonId) {
      if (!isStaffOfSector(actor, actor.sectorId)) throw forbidden("Solo la directiva puede vincular una persona del registro reservado");
      await loadPersonInScope(actor, data.vulnerablePersonId);
    }
    const req = await prisma.helpRequest.create({
      data: {
        sectorId: actor.sectorId,
        requestedById: actor.userId,
        vulnerablePersonId: data.vulnerablePersonId,
        helpType: data.helpType,
        description: data.description,
        safeContactName: data.safeContactName,
        safeContactPhone: phoneOr400(data.safeContactPhone),
        preferredSchedule: data.preferredSchedule,
        consentGiven: true,
        consentAt: new Date(),
        status: "ABIERTA"
      }
    });
    await audit(prisma, {
      sectorId: actor.sectorId, userId: actor.userId, action: "SOLICITUD_AYUDA", entity: "HelpRequest", entityId: req.id, ipAddress: ip,
      details: { helpType: data.helpType }
    });
    return req;
  }

  /** Directiva: todas las del sector. Resto: las que pidio, o las asignadas a su persona mientras esten vigentes */
  static async listHelpRequests(actor: Actor, q: any) {
    const where: Prisma.HelpRequestWhereInput = {};
    if (isSuperadmin(actor)) {
      // sin filtro de sector
    } else if (isStaffOfSector(actor, actor.sectorId)) {
      where.sectorId = actor.sectorId;
    } else {
      where.OR = [{ requestedById: actor.userId }, { assignedToId: actor.userId, status: "ASIGNADA", accessRevokedAt: null }];
    }
    if (q.status) where.status = q.status;
    if (q.helpType) where.helpType = q.helpType;
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.helpRequest.findMany({ where, skip, take, orderBy: { createdAt: "desc" } }),
      prisma.helpRequest.count({ where })
    ]);
    return {
      items: items.map((r) => ({ ...r, isAssignedToMe: r.assignedToId === actor.userId, isMine: r.requestedById === actor.userId })),
      pagination: pageMeta(total, page, limit)
    };
  }

  static async updateHelpRequest(actor: Actor, id: string, data: any, ip?: string) {
    const r = await prisma.helpRequest.findUnique({ where: { id } });
    if (!r) throw notFound("Solicitud no encontrada");
    const isStaff = isStaffOfSector(actor, r.sectorId);
    const isRequester = r.requestedById === actor.userId;
    let update: Prisma.HelpRequestUpdateInput;
    let action: string;

    if (data.action === "ASSIGN") {
      if (!isStaff) throw forbidden("Solo la directiva del sector puede asignar solicitudes");
      if (!["ABIERTA", "ASIGNADA"].includes(r.status)) throw conflict(`No se puede asignar una solicitud ${r.status}`);
      if (data.assignedToUserId === r.requestedById) throw badRequest("La persona asignada no puede ser quien solicito la ayuda");
      const assignee = await prisma.user.findFirst({
        where: {
          id: data.assignedToUserId,
          sectorId: r.sectorId,
          isActive: true,
          verificationStatus: VerificationStatus.VERIFICADO,
          role: { notIn: [Role.SUPERADMIN, ...AUTHORITY_ROLES] }
        }
      });
      if (!assignee) throw badRequest("La persona asignada debe ser un vecino verificado y activo del mismo sector");
      update = { status: "ASIGNADA", assignedToId: assignee.id, assignedAt: new Date(), assignedById: actor.userId, accessRevokedAt: null };
      action = "ASIGNACION_SOLICITUD_AYUDA";
    } else if (data.action === "REVOKE_ACCESS") {
      if (!isStaff && !isRequester) throw forbidden("Solo la directiva o quien solicito pueden retirar el permiso");
      if (r.status !== "ASIGNADA" || !r.assignedToId) throw conflict("La solicitud no tiene una persona asignada");
      update = { status: "ABIERTA", assignedToId: null, accessRevokedAt: new Date() };
      action = "RETIRO_PERMISO_SOLICITUD_AYUDA";
    } else {
      if (!isStaff && !isRequester) throw forbidden("Solo la directiva o quien solicito pueden cerrar la solicitud");
      if (["CERRADA", "RETIRADA"].includes(r.status)) throw conflict("La solicitud ya esta cerrada");
      update = { status: isRequester && !isStaff ? "RETIRADA" : "CERRADA", closedAt: new Date(), accessRevokedAt: r.assignedToId ? new Date() : null };
      action = "CIERRE_SOLICITUD_AYUDA";
    }
    const updated = await prisma.helpRequest.update({ where: { id }, data: update });
    await audit(prisma, {
      sectorId: r.sectorId, userId: actor.userId, action, entity: "HelpRequest", entityId: id, ipAddress: ip,
      details: { previousAssignee: r.assignedToId, newAssignee: updated.assignedToId, reason: data.reason }
    });
    return updated;
  }

  // ---------------- Contactos institucionales ----------------
  static async listInstitutionalContacts(actor: Actor, q: any) {
    const canSeeDrafts = isSuperadmin(actor) || isStaffOfSector(actor, actor.sectorId);
    const where: Prisma.InstitutionalContactWhereInput = isSuperadmin(actor) ? {} : { OR: [{ sectorId: null }, { sectorId: actor.sectorId }] };
    if (!canSeeDrafts) where.status = "PUBLICO";
    else if (q.status) where.status = q.status;
    if (q.category) where.category = q.category;
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.institutionalContact.findMany({ where, skip, take, orderBy: [{ category: "asc" }, { name: "asc" }] }),
      prisma.institutionalContact.count({ where })
    ]);
    const shaped = canSeeDrafts
      ? items
      : items.map(({ createdById: _c, reviewedById: _r, ...c }) => c);
    return { items: shaped, pagination: pageMeta(total, page, limit) };
  }

  private static assertPublishable(actor: Actor, sectorId: string | null, merged: { officialSourceUrl?: string | null; sourceCheckedAt?: Date | string | null }) {
    if (!merged.officialSourceUrl || !merged.sourceCheckedAt) {
      throw badRequest("Para publicar se requiere fuente oficial (officialSourceUrl) y fecha de verificacion (sourceCheckedAt)");
    }
    const allowed = sectorId ? isPresidentOfSector(actor, sectorId) : isSuperadmin(actor);
    if (!allowed) throw forbidden("Solo la presidencia del sector (o SUPERADMIN para contactos globales) puede revisar y publicar");
  }

  static async createInstitutionalContact(actor: Actor, data: any, ip?: string) {
    if (data.global && !isSuperadmin(actor)) throw forbidden("Solo SUPERADMIN crea contactos globales");
    const sectorId = data.global ? null : actor.sectorId;
    const publish = data.status === "PUBLICO";
    if (publish) CareService.assertPublishable(actor, sectorId, data);
    const { global: _g, ...fields } = data;
    const contact = await prisma.institutionalContact.create({
      data: {
        ...fields,
        sectorId,
        sourceCheckedAt: data.sourceCheckedAt ? new Date(data.sourceCheckedAt) : null,
        createdById: actor.userId,
        reviewedById: publish ? actor.userId : null,
        reviewedAt: publish ? new Date() : null
      }
    });
    await audit(prisma, {
      sectorId, userId: actor.userId, action: "ALTA_CONTACTO_INSTITUCIONAL", entity: "InstitutionalContact", entityId: contact.id, ipAddress: ip,
      details: { status: contact.status, global: !sectorId }
    });
    return contact;
  }

  static async updateInstitutionalContact(actor: Actor, id: string, data: any, ip?: string) {
    const contact = await prisma.institutionalContact.findUnique({ where: { id } });
    if (!contact) throw notFound("Contacto no encontrado");
    const canEdit = contact.sectorId ? isStaffOfSector(actor, contact.sectorId) : isSuperadmin(actor);
    if (!canEdit) throw forbidden("No puede editar contactos de otro sector o globales");

    const nextStatus = data.status ?? contact.status;
    const update: Prisma.InstitutionalContactUncheckedUpdateInput = { ...data };
    if (data.sourceCheckedAt) update.sourceCheckedAt = new Date(data.sourceCheckedAt);
    if (nextStatus === "PUBLICO") {
      CareService.assertPublishable(actor, contact.sectorId, {
        officialSourceUrl: data.officialSourceUrl ?? contact.officialSourceUrl,
        sourceCheckedAt: data.sourceCheckedAt ?? contact.sourceCheckedAt
      });
      update.reviewedById = actor.userId;
      update.reviewedAt = new Date();
    }
    const updated = await prisma.institutionalContact.update({ where: { id }, data: update });
    await audit(prisma, {
      sectorId: contact.sectorId, userId: actor.userId, action: "EDICION_CONTACTO_INSTITUCIONAL", entity: "InstitutionalContact", entityId: id, ipAddress: ip,
      details: { from: contact.status, to: updated.status, fields: Object.keys(data) }
    });
    return updated;
  }

  // ---------------- Directorios existentes ----------------
  static async getDomesticViolenceDirectory() {
    return prisma.domesticViolenceResource.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
  }

  static async getUsefulContacts(actor: Actor, sectorId?: string) {
    const scope = resolveSectorScope(actor, sectorId);
    const where: Prisma.PoiLocationWhereInput = { type: { in: ["PUNTO_SEGURO", "MUNICIPIO", "INFOCENTRO"] } };
    if (scope) where.sectorId = scope;
    const [pois, institutional] = await Promise.all([
      prisma.poiLocation.findMany({
        where,
        select: { id: true, name: true, type: true, contactPhone: true, address: true, latitude: true, longitude: true }
      }),
      prisma.institutionalContact.findMany({
        where: { status: "PUBLICO", OR: [{ sectorId: null }, { sectorId: actor.sectorId }] },
        select: { id: true, name: true, category: true, phone: true, email: true, address: true, schedule: true, officialSourceUrl: true, reviewedAt: true },
        orderBy: [{ category: "asc" }, { name: "asc" }]
      })
    ]);
    return {
      nationalHotlines: [
        { service: "Emergencias Generales (ECU 911)", number: "911" },
        { service: "Policia Nacional - Denuncias", number: "1800-DELITO" },
        { service: "Violencia Intrafamiliar (DEVIF)", number: "1800-DELITO Opción 4" },
        { service: "Cuerpo de Bomberos", number: "911 / 102" }
      ],
      sectorStations: pois,
      institutionalContacts: institutional
    };
  }
}
