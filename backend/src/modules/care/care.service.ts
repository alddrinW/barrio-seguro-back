import { prisma } from "../../config/database.js";

export class CareService {
  /**
   * Registro confidencial con consentimiento de persona vulnerable (RF-29, RF-30, RN-04, RN-11)
   */
  static async createVulnerablePerson(
    sectorId: string,
    registeredById: string,
    data: {
      fullName: string;
      nationalId: string;
      age?: number;
      conditionType: string;
      address: string;
      latitude?: number;
      longitude?: number;
      careNotes?: string;
      hasInformedConsent: boolean;
      supportContacts?: Array<{
        name: string;
        phone: string;
        relationship: string;
        isPrimary?: boolean;
      }>;
    }
  ) {
    if (!data.hasInformedConsent) {
      throw {
        statusCode: 422,
        message: "El consentimiento informado es obligatorio para registrar a una persona vulnerable (RN-11)"
      };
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
        registeredById,
        supportContacts: {
          create: (data.supportContacts ?? []).map((c) => ({
            name: c.name,
            phone: c.phone,
            relationship: c.relationship,
            isPrimary: c.isPrimary ?? false
          }))
        }
      },
      include: {
        supportContacts: true
      }
    });

    await prisma.auditLog.create({
      data: {
        sectorId,
        userId: registeredById,
        action: "REGISTRO_PERSONA_VULNERABLE",
        entity: "VulnerablePerson",
        entityId: person.id,
        details: { conditionType: data.conditionType, hasConsent: true }
      }
    });

    return person;
  }

  /**
   * Listar padron reservado de personas vulnerables (RN-04)
   */
  static async listVulnerablePersons(sectorId: string) {
    return prisma.vulnerablePerson.findMany({
      where: { sectorId },
      include: {
        supportContacts: true
      },
      orderBy: { createdAt: "desc" }
    });
  }

  static async getVulnerablePersonById(id: string, sectorId: string) {
    const person = await prisma.vulnerablePerson.findFirst({
      where: { id, sectorId },
      include: { supportContacts: true }
    });

    if (!person) {
      throw { statusCode: 404, message: "Registro no encontrado o no pertenece a su sector" };
    }

    return person;
  }

  /**
   * Directorio y rutas de atencion en violencia intrafamiliar (RF-31, RN-04)
   */
  static async getDomesticViolenceDirectory() {
    return prisma.domesticViolenceResource.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" }
    });
  }

  /**
   * Directorio de contactos de utilidad publica (RF-32)
   */
  static async getUsefulContacts(sectorId?: string) {
    const emergencyPoiTypes = ["PUNTO_SEGURO", "MUNICIPIO", "INFOCENTRO"];
    const where: any = {
      type: { in: emergencyPoiTypes as any }
    };
    if (sectorId) {
      where.sectorId = sectorId;
    }

    const pois = await prisma.poiLocation.findMany({
      where,
      select: {
        id: true,
        name: true,
        type: true,
        contactPhone: true,
        address: true,
        latitude: true,
        longitude: true
      }
    });

    return {
      nationalHotlines: [
        { service: "Emergencias Generales (ECU 911)", number: "911" },
        { service: "Policia Nacional - Denuncias", number: "1800-DELITO" },
        { service: "Violencia Intrafamiliar (DEVIF)", number: "1800-DELITO Opción 4" },
        { service: "Cuerpo de Bomberos", number: "911 / 102" }
      ],
      sectorStations: pois
    };
  }
}
