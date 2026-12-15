import { EventStatus, EventType, Prisma } from "@prisma/client";
import { prisma } from "../../config/database.js";
import { Actor, isStaffOfSector, isSuperadmin, requireSectorScope } from "../../utils/access.js";
import { badRequest, conflict, forbidden, notFound } from "../../utils/http-error.js";
import { audit } from "../../utils/audit.js";
import { pageArgs, pageMeta } from "../../utils/pagination.js";

const TRANSITIONS: Record<EventStatus, EventStatus[]> = {
  PROGRAMADO: [EventStatus.EN_CURSO, EventStatus.FINALIZADO, EventStatus.CANCELADO],
  EN_CURSO: [EventStatus.FINALIZADO, EventStatus.CANCELADO],
  FINALIZADO: [],
  CANCELADO: []
};

type EventRef = { id: string; sectorId: string; organizerId: string; visibility: string };

const canSee = (actor: Actor, e: EventRef) => isSuperadmin(actor) || e.visibility === "PUBLICO" || e.sectorId === actor.sectorId;
const canManage = (actor: Actor, e: EventRef) => e.organizerId === actor.userId || isStaffOfSector(actor, e.sectorId);

function visibilityFrom(data: { visibility?: string; isPublic?: boolean }) {
  if (data.visibility) return data.visibility;
  if (data.isPublic === false) return "SOLO_BARRIO";
  return "PUBLICO";
}

async function loadEvent(id: string) {
  const e = await prisma.communityEvent.findUnique({ where: { id } });
  if (!e) throw notFound("Evento no encontrado");
  return e;
}

function withSpots<T extends { capacity: number | null; attendeesCount: number }>(e: T) {
  return { ...e, availableSpots: e.capacity == null ? null : Math.max(0, e.capacity - e.attendeesCount) };
}

export class EventsService {
  static async create(data: any, actor: Actor, ip?: string) {
    const sectorId = requireSectorScope(actor, data.sectorId);
    const sector = await prisma.sector.findUnique({ where: { id: sectorId } });
    if (!sector) throw notFound("Sector no encontrado");
    const visibility = visibilityFrom(data);

    const event = await prisma.communityEvent.create({
      data: {
        sectorId,
        organizerId: actor.userId,
        organizerName: data.organizerName,
        title: data.title,
        description: data.description,
        eventType: data.eventType as EventType,
        latitude: data.latitude,
        longitude: data.longitude,
        address: data.address,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        capacity: data.capacity ?? null,
        visibility,
        isPublic: visibility === "PUBLICO",
        status: EventStatus.PROGRAMADO
      },
      include: { organizer: { select: { id: true, firstName: true, lastName: true, role: true } } }
    });
    await audit(prisma, {
      sectorId, userId: actor.userId, action: "CREACION_EVENTO", entity: "CommunityEvent", entityId: event.id, ipAddress: ip,
      details: { title: event.title, visibility, capacity: event.capacity }
    });
    return withSpots(event);
  }

  static async update(id: string, data: any, actor: Actor, ip?: string) {
    const event = await loadEvent(id);
    if (!canManage(actor, event)) throw forbidden("Solo el organizador o la directiva del sector pueden editar el evento");
    if (event.status === EventStatus.FINALIZADO || event.status === EventStatus.CANCELADO) {
      throw conflict(`No se puede editar un evento ${event.status}`);
    }
    const start = data.startDate ? new Date(data.startDate) : event.startDate;
    const end = data.endDate ? new Date(data.endDate) : event.endDate;
    if (end <= start) throw badRequest("La fecha de fin debe ser posterior a la fecha de inicio");
    if (data.capacity != null && data.capacity < event.attendeesCount) {
      throw conflict(`El cupo no puede ser menor a los ${event.attendeesCount} asistentes confirmados`);
    }

    const update: Prisma.CommunityEventUpdateInput = { ...data, startDate: start, endDate: end };
    if (data.visibility !== undefined || data.isPublic !== undefined) {
      const visibility = visibilityFrom(data);
      update.visibility = visibility;
      update.isPublic = visibility === "PUBLICO";
    }
    const updated = await prisma.communityEvent.update({ where: { id }, data: update });
    await audit(prisma, {
      sectorId: event.sectorId, userId: actor.userId, action: "EDICION_EVENTO", entity: "CommunityEvent", entityId: id, ipAddress: ip,
      details: { fields: Object.keys(data) }
    });
    return withSpots(updated);
  }

  static async listAll(actor: Actor, q: any) {
    const and: Prisma.CommunityEventWhereInput[] = [];
    if (!isSuperadmin(actor)) and.push({ OR: [{ visibility: "PUBLICO" }, { sectorId: actor.sectorId }] });
    if (q.sectorId) and.push({ sectorId: q.sectorId });
    if (q.eventType) and.push({ eventType: q.eventType });
    if (q.status) and.push({ status: q.status });
    if (q.visibility) and.push({ visibility: q.visibility });
    if (q.upcomingOnly === "true") and.push({ endDate: { gte: new Date() } });
    if (q.from) and.push({ startDate: { gte: new Date(q.from) } });
    if (q.to) and.push({ startDate: { lte: new Date(q.to) } });
    if (q.search) {
      and.push({ OR: [{ title: { contains: q.search, mode: "insensitive" } }, { description: { contains: q.search, mode: "insensitive" } }] });
    }
    const where: Prisma.CommunityEventWhereInput = { AND: and };
    const { skip, take, page, limit } = pageArgs(q);
    const [events, total] = await Promise.all([
      prisma.communityEvent.findMany({
        where, skip, take,
        include: {
          sector: { select: { id: true, name: true, code: true } },
          organizer: { select: { id: true, firstName: true, lastName: true, role: true } },
          attendances: { where: { userId: actor.userId }, select: { id: true } }
        },
        orderBy: { startDate: "asc" }
      }),
      prisma.communityEvent.count({ where })
    ]);
    return {
      items: events.map(({ attendances, ...e }) => ({ ...withSpots(e), isAttending: attendances.length > 0 })),
      pagination: pageMeta(total, page, limit)
    };
  }

  static async listMine(actor: Actor, q: { page: number; limit: number; role: string; status?: EventStatus }) {
    const or: Prisma.CommunityEventWhereInput[] = [];
    if (q.role !== "attendee") or.push({ organizerId: actor.userId });
    if (q.role !== "organizer") or.push({ attendances: { some: { userId: actor.userId } } });
    const where: Prisma.CommunityEventWhereInput = { OR: or };
    if (q.status) where.status = q.status;
    const { skip, take, page, limit } = pageArgs(q);
    const [events, total] = await Promise.all([
      prisma.communityEvent.findMany({
        where, skip, take, orderBy: { startDate: "asc" },
        include: {
          sector: { select: { id: true, name: true } },
          attendances: { where: { userId: actor.userId }, select: { confirmedAt: true } }
        }
      }),
      prisma.communityEvent.count({ where })
    ]);
    return {
      items: events.map(({ attendances, ...e }) => ({
        ...withSpots(e),
        isOrganizer: e.organizerId === actor.userId,
        isAttending: attendances.length > 0,
        confirmedAt: attendances[0]?.confirmedAt ?? null
      })),
      pagination: pageMeta(total, page, limit)
    };
  }

  static async getById(id: string, actor: Actor) {
    const event = await prisma.communityEvent.findUnique({
      where: { id },
      include: {
        sector: { select: { id: true, name: true, code: true, city: true } },
        organizer: { select: { id: true, firstName: true, lastName: true, role: true } },
        attendances: { where: { userId: actor.userId }, select: { confirmedAt: true } }
      }
    });
    if (!event) throw notFound("Evento no encontrado");
    if (!canSee(actor, event)) throw forbidden("Este evento es solo para vecinos del barrio");
    const { attendances, ...rest } = event;
    return {
      ...withSpots(rest),
      isAttending: attendances.length > 0,
      canManage: canManage(actor, event)
    };
  }

  static async attend(eventId: string, actor: Actor) {
    const event = await loadEvent(eventId);
    if (!canSee(actor, event)) throw forbidden("Este evento es solo para vecinos del barrio");
    if (event.status !== EventStatus.PROGRAMADO && event.status !== EventStatus.EN_CURSO) {
      throw conflict(`No se puede confirmar asistencia a un evento ${event.status}`);
    }
    const existing = await prisma.eventAttendance.findUnique({ where: { eventId_userId: { eventId, userId: actor.userId } } });
    if (existing) throw conflict("El usuario ya confirmo asistencia a este evento");

    return prisma.$transaction(async (tx) => {
      // Incremento condicionado al cupo, atomico en la base
      const updatedRows = await tx.$executeRaw`
        UPDATE "community_events" SET "attendeesCount" = "attendeesCount" + 1, "updatedAt" = NOW()
        WHERE "id" = ${eventId} AND ("capacity" IS NULL OR "attendeesCount" < "capacity")`;
      if (updatedRows === 0) throw conflict("El evento alcanzo su cupo maximo");
      const attendance = await tx.eventAttendance.create({ data: { eventId, userId: actor.userId } });
      const updatedEvent = await tx.communityEvent.findUnique({
        where: { id: eventId },
        select: { id: true, title: true, attendeesCount: true, capacity: true }
      });
      return { attendance, event: updatedEvent ? withSpots(updatedEvent) : null };
    });
  }

  static async cancelAttendance(eventId: string, actor: Actor) {
    const event = await loadEvent(eventId);
    if (event.status === EventStatus.FINALIZADO) throw conflict("El evento ya finalizo");
    const existing = await prisma.eventAttendance.findUnique({ where: { eventId_userId: { eventId, userId: actor.userId } } });
    if (!existing) throw notFound("No se encontro confirmacion previa de asistencia");
    await prisma.$transaction(async (tx) => {
      await tx.eventAttendance.delete({ where: { id: existing.id } });
      await tx.$executeRaw`
        UPDATE "community_events" SET "attendeesCount" = GREATEST("attendeesCount" - 1, 0), "updatedAt" = NOW()
        WHERE "id" = ${eventId}`;
    });
    return { message: "Asistencia cancelada exitosamente" };
  }

  static async updateStatus(id: string, status: EventStatus, actor: Actor, reason?: string, ip?: string) {
    const event = await loadEvent(id);
    if (!canManage(actor, event)) throw forbidden("Solo el organizador o la directiva del sector pueden cambiar el estado");
    if (event.status !== status && !TRANSITIONS[event.status].includes(status)) {
      throw conflict(`Transicion no permitida: ${event.status} -> ${status}`);
    }
    const updated = await prisma.communityEvent.update({ where: { id }, data: { status } });
    await audit(prisma, {
      sectorId: event.sectorId, userId: actor.userId, action: "CAMBIO_ESTADO_EVENTO", entity: "CommunityEvent", entityId: id, ipAddress: ip,
      details: { from: event.status, to: status, reason }
    });
    return updated;
  }

  static async attendees(id: string, actor: Actor, q: { page: number; limit: number }) {
    const event = await loadEvent(id);
    if (!canManage(actor, event)) throw forbidden("Solo el organizador o la directiva del sector pueden ver los asistentes");
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.eventAttendance.findMany({
        where: { eventId: id }, skip, take, orderBy: { confirmedAt: "asc" },
        include: { user: { select: { id: true, firstName: true, lastName: true, familyUnitCode: true, role: true } } }
      }),
      prisma.eventAttendance.count({ where: { eventId: id } })
    ]);
    return { items, capacity: event.capacity, pagination: pageMeta(total, page, limit) };
  }
}
