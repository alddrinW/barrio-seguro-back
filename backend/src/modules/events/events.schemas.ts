import { z } from "zod";
import { EventType, EventStatus } from "@prisma/client";
import { paginationQuery } from "../../utils/pagination.js";

export const EVENT_VISIBILITY = ["PUBLICO", "SOLO_BARRIO"] as const;

const base = {
  title: z.string().trim().min(5, "El titulo debe tener al menos 5 caracteres").max(120),
  description: z.string().trim().min(20, "La descripcion debe tener al menos 20 caracteres").max(2000),
  eventType: z.nativeEnum(EventType),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().trim().min(5, "El lugar del evento es requerido").max(200),
  startDate: z.string().datetime("Formato de fecha de inicio ISO requerido"),
  endDate: z.string().datetime("Formato de fecha de finalizacion ISO requerido"),
  capacity: z.number().int().min(1, "El cupo debe ser al menos 1").max(5000).nullable().optional(),
  organizerName: z.string().trim().min(3).max(120).optional(),
  visibility: z.enum(EVENT_VISIBILITY).optional(),
  isPublic: z.boolean().optional()
};

export const createEventSchema = z
  .object({ sectorId: z.string().uuid("El sectorId debe ser un UUID valido").optional(), ...base })
  .refine((d) => new Date(d.endDate) > new Date(d.startDate), {
    message: "La fecha de fin debe ser posterior a la fecha de inicio",
    path: ["endDate"]
  });

export const updateEventSchema = z
  .object({
    title: base.title.optional(),
    description: base.description.optional(),
    eventType: base.eventType.optional(),
    latitude: base.latitude.optional(),
    longitude: base.longitude.optional(),
    address: base.address.optional(),
    startDate: base.startDate.optional(),
    endDate: base.endDate.optional(),
    capacity: base.capacity,
    organizerName: base.organizerName,
    visibility: base.visibility,
    isPublic: base.isPublic
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: "Debe enviar al menos un campo" })
  .refine((d) => !d.startDate || !d.endDate || new Date(d.endDate) > new Date(d.startDate), {
    message: "La fecha de fin debe ser posterior a la fecha de inicio",
    path: ["endDate"]
  });

export const updateEventStatusSchema = z.object({
  status: z.nativeEnum(EventStatus),
  reason: z.string().trim().max(300).optional()
});

const dateStr = z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Fecha invalida");

export const listEventsQuerySchema = z.object({
  ...paginationQuery,
  sectorId: z.string().uuid().optional(),
  eventType: z.nativeEnum(EventType).optional(),
  status: z.nativeEnum(EventStatus).optional(),
  visibility: z.enum(EVENT_VISIBILITY).optional(),
  search: z.string().trim().max(100).optional(),
  from: dateStr.optional(),
  to: dateStr.optional(),
  upcomingOnly: z.enum(["true", "false"]).optional()
});

export const mineEventsQuerySchema = z.object({
  ...paginationQuery,
  role: z.enum(["organizer", "attendee", "all"]).default("all"),
  status: z.nativeEnum(EventStatus).optional()
});
