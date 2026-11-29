import { z } from "zod";

export const createVulnerablePersonSchema = z.object({
  sectorId: z.string().uuid("sectorId debe ser un UUID valido").optional(),
  fullName: z.string().min(3, "El nombre completo es requerido"),
  nationalId: z.string().min(5, "La cedula es obligatoria"),
  age: z.number().int().min(0).max(120).optional(),
  conditionType: z.string().min(2, "Tipo de condicion/vulnerabilidad requerido"),
  address: z.string().min(5, "La direccion domiciliaria es obligatoria"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  careNotes: z.string().optional(),
  hasInformedConsent: z.boolean().refine((val) => val === true, {
    message: "El consentimiento informado es obligatorio para registrar a una persona vulnerable (RN-11)"
  }),
  supportContacts: z
    .array(
      z.object({
        name: z.string().min(2),
        phone: z.string().min(7),
        relationship: z.string().min(2),
        isPrimary: z.boolean().default(false)
      })
    )
    .optional()
});
