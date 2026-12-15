import { z } from "zod";
import { Role, VerificationStatus } from "@prisma/client";
import { paginationQuery } from "../../utils/pagination.js";

export const HOUSEHOLD_RELATIONS = ["JEFE_HOGAR", "CONYUGE", "HIJO_A", "PADRE_MADRE", "ABUELO_A", "NIETO_A", "HERMANO_A", "OTRO_FAMILIAR", "NO_FAMILIAR"] as const;

export const censusResidentSchema = z.object({
  sectorId: z.string().uuid("El sectorId debe ser un UUID valido"),
  nationalId: z.string().min(5, "La identificacion/cedula debe tener al menos 5 caracteres"),
  email: z.string().email("Formato de correo electronico invalido"),
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  phone: z.string().min(7, "El telefono debe tener al menos 7 digitos"),
  address: z.string().min(5, "La direccion debe ser especifica"),
  familyUnitCode: z.string().min(3, "El codigo de unidad familiar es obligatorio"),
  role: z.nativeEnum(Role).default(Role.RESIDENTE),
  password: z.string().min(8, "La contraseña temporal debe tener al menos 8 caracteres").optional()
});

export const registerResidentSchema = z
  .object({
    sectorId: z.string().uuid("El sectorId debe ser un UUID valido"),
    nationalId: z.string().trim().min(5, "La identificacion/cedula debe tener al menos 5 caracteres").max(20),
    // Seccion 6: el correo se mantiene obligatorio
    email: z.string().trim().toLowerCase().email("Formato de correo electronico invalido"),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(128),
    firstName: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(60),
    lastName: z.string().trim().min(2, "El apellido debe tener al menos 2 caracteres").max(60),
    phone: z.string().min(7, "El telefono debe tener al menos 7 digitos").max(20),
    address: z.string().trim().min(5, "La direccion debe ser especifica").max(200),
    familyUnitCode: z.string().trim().min(3).max(40).optional(),
    invitationCode: z.string().trim().min(3).max(40).optional(),
    inviteCode: z.string().trim().min(3).max(40).optional(),
    householdName: z.string().trim().min(2).max(80).optional(),
    householdSize: z.number().int().min(1).max(30).optional(),
    householdRelation: z.enum(HOUSEHOLD_RELATIONS).optional(),
    consentAccepted: z.boolean().optional(),
    consentVersion: z.string().trim().max(20).optional()
  })
  .refine((d) => d.consentAccepted !== false, {
    message: "Debe aceptar el tratamiento de datos para registrarse",
    path: ["consentAccepted"]
  });

export const verifyResidentSchema = z.object({
  status: z.enum(["VERIFICADO", "RECHAZADO"]),
  notes: z.string().optional()
});

export const updateUserRoleSchema = z.object({
  role: z.nativeEnum(Role),
  isActive: z.boolean().optional()
});

const NOT_EDITABLE: Record<string, string> = {
  nationalId: "La cedula no es editable",
  role: "El rol no es editable desde el perfil",
  email: "El correo no es editable desde el perfil",
  verificationStatus: "El estado de verificacion no es editable",
  familyUnitCode: "El codigo de hogar no es editable"
};

export const updateMeSchema = z
  .object({
    firstName: z.string().trim().min(2).max(60).optional(),
    lastName: z.string().trim().min(2).max(60).optional(),
    phone: z.string().min(7).max(20).optional(),
    address: z.string().trim().min(5).max(200).optional(),
    sectorId: z.string().uuid().optional(),
    householdName: z.string().trim().min(2).max(80).optional(),
    householdSize: z.number().int().min(1).max(30).optional(),
    householdRelation: z.enum(HOUSEHOLD_RELATIONS).optional(),
    nationalId: z.any().optional(),
    role: z.any().optional(),
    email: z.any().optional(),
    verificationStatus: z.any().optional(),
    familyUnitCode: z.any().optional()
  })
  .superRefine((d, ctx) => {
    for (const [key, message] of Object.entries(NOT_EDITABLE)) {
      if ((d as any)[key] !== undefined) ctx.addIssue({ code: "custom", path: [key], message });
    }
    const editable = Object.keys(d).filter((k) => !(k in NOT_EDITABLE) && (d as any)[k] !== undefined);
    if (editable.length === 0) ctx.addIssue({ code: "custom", path: [], message: "Debe enviar al menos un campo editable" });
  })
  .transform(({ nationalId: _n, role: _r, email: _e, verificationStatus: _v, familyUnitCode: _f, ...rest }) => rest);

export const familyMemberSchema = z.object({
  fullName: z.string().trim().min(3, "Nombre completo requerido").max(120),
  relation: z.enum(HOUSEHOLD_RELATIONS),
  birthYear: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
  nationalId: z.string().trim().min(5).max(20).optional()
});

export const listUsersQuerySchema = z.object({
  ...paginationQuery,
  status: z.nativeEnum(VerificationStatus).optional(),
  sectorId: z.string().uuid().optional(),
  role: z.nativeEnum(Role).optional(),
  search: z.string().trim().max(100).optional()
});
