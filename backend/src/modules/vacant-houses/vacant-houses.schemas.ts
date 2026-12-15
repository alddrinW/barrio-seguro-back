import { z } from "zod";
import { paginationQuery } from "../../utils/pagination.js";

export const V2_STATUSES = ["SIN_VIGILANCIA", "EN_REVISION", "VIGILANCIA_ACTIVA", "FINALIZADA", "RECHAZADA"] as const;
export const FREQUENCIES = ["DIARIA", "CADA_2_DIAS", "DOS_VECES_SEMANA", "SEMANAL"] as const;
export const PRIORITIES = ["BAJA", "MEDIA", "ALTA", "CRITICA"] as const;

const isoDate = (msg: string) => z.string().datetime(msg);
const phone = z.string().trim().min(7, "Telefono invalido").max(20);

const accessPersonSchema = z.object({
  userId: z.string().uuid().optional(),
  fullName: z.string().trim().min(3).max(120).optional(),
  phone: phone.optional(),
  relationship: z.string().trim().max(60).optional()
}).refine((p) => p.userId || (p.fullName && p.phone), {
  message: "Cada persona con acceso requiere userId, o nombre completo y telefono"
});

export const createVacantHouseSchema = z
  .object({
    sectorId: z.string().uuid("El sectorId debe ser un UUID valido").optional(),
    houseName: z.string().trim().min(2).max(80).optional(),
    propertyAddress: z.string().trim().min(5, "La direccion del inmueble es obligatoria").max(200).optional(),
    address: z.string().trim().min(5).max(200).optional(),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    departureDate: isoDate("Formato de fecha de salida ISO requerido"),
    returnDate: isoDate("Formato de fecha de retorno ISO requerido"),
    trustedNeighborName: z.string().trim().min(3, "El nombre del vecino de confianza es requerido").optional(),
    trustedNeighborPhone: phone.optional(),
    emergencyContactPhone: phone.optional(),
    trustedPhones: z.array(phone).max(5).default([]),
    accessPersons: z.array(accessPersonSchema).max(10).default([]),
    specialInstructions: z.string().max(1000).optional()
  })
  .refine((d) => d.propertyAddress || d.address, { message: "La direccion del inmueble es obligatoria", path: ["propertyAddress"] })
  .refine((d) => new Date(d.returnDate) > new Date(d.departureDate), {
    message: "La fecha de retorno debe ser posterior a la fecha de salida",
    path: ["returnDate"]
  })
  .refine((d) => d.trustedNeighborPhone || d.trustedPhones.length > 0, {
    message: "Indique al menos un telefono de confianza",
    path: ["trustedPhones"]
  })
  .refine((d) => d.trustedNeighborName || d.accessPersons.some((p) => p.fullName || p.userId), {
    message: "Indique un vecino de confianza o una persona con acceso",
    path: ["accessPersons"]
  });

export const correctVacantHouseSchema = z
  .object({
    houseName: z.string().trim().min(2).max(80).optional(),
    propertyAddress: z.string().trim().min(5).max(200).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    departureDate: isoDate("Fecha ISO invalida").optional(),
    returnDate: isoDate("Fecha ISO invalida").optional(),
    trustedNeighborName: z.string().trim().min(3).optional(),
    trustedNeighborPhone: phone.optional(),
    emergencyContactPhone: phone.optional(),
    trustedPhones: z.array(phone).max(5).optional(),
    specialInstructions: z.string().max(1000).optional()
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: "Debe enviar al menos un campo" });

export const updateVacantHouseStatusSchema = z.object({
  status: z.enum(V2_STATUSES)
});

export const assignVacantHouseSchema = z
  .object({
    assignedToUserId: z.string().uuid("Responsable invalido"),
    watchFrom: isoDate("Fecha 'desde' ISO requerida"),
    watchUntil: isoDate("Fecha 'hasta' ISO requerida"),
    frequency: z.enum(FREQUENCIES),
    priority: z.enum(PRIORITIES).default("MEDIA"),
    note: z.string().trim().max(500).optional()
  })
  .refine((d) => new Date(d.watchUntil) > new Date(d.watchFrom), {
    message: "'hasta' debe ser posterior a 'desde'",
    path: ["watchUntil"]
  });

export const reviewVacantHouseSchema = z.object({
  decision: z.enum(["REQUEST_CORRECTION", "REJECT"]),
  reason: z.string().trim().min(10, "El motivo es obligatorio (minimo 10 caracteres)").max(500)
});

export const grantAccessSchema = z
  .object({
    userId: z.string().uuid().optional(),
    fullName: z.string().trim().min(3).max(120).optional(),
    phone: phone.optional(),
    relationship: z.string().trim().max(60).optional()
  })
  .refine((p) => p.userId || (p.fullName && p.phone), { message: "Envie userId, o nombre completo y telefono" });

export const accessParamsSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid("userId debe ser un UUID valido")
});

export const createInspectionLogSchema = z
  .object({
    statusFound: z.string().min(3, "El estado encontrado es obligatorio (ej. SIN_NOVEDAD)").max(60),
    notes: z.string().min(5, "Las observaciones de la ronda son requeridas").max(2000),
    visitedAt: isoDate("Fecha de visita ISO invalida").optional(),
    checkedItems: z.array(z.string().trim().min(2).max(60)).max(20).default([]),
    nextReviewAt: isoDate("Fecha de siguiente revision ISO invalida").optional(),
    photoUrl: z.string().url("URL de foto invalida").optional()
  })
  .refine((d) => !d.visitedAt || new Date(d.visitedAt).getTime() <= Date.now() + 5 * 60 * 1000, {
    message: "La fecha de visita no puede ser futura",
    path: ["visitedAt"]
  })
  .refine((d) => !d.nextReviewAt || new Date(d.nextReviewAt) > new Date(d.visitedAt ?? Date.now()), {
    message: "La siguiente revision debe ser posterior a la visita",
    path: ["nextReviewAt"]
  });

export const inspectionNoteSchema = z.object({
  note: z.string().trim().min(5, "La aclaracion debe tener al menos 5 caracteres").max(1000)
});

export const listVacantHousesQuerySchema = z.object({
  ...paginationQuery,
  status: z.enum(V2_STATUSES).optional(),
  sectorId: z.string().uuid().optional(),
  assignedToUserId: z.string().uuid().optional()
});

export const mineVacantHousesQuerySchema = z.object({
  ...paginationQuery,
  status: z.enum(V2_STATUSES).optional()
});
