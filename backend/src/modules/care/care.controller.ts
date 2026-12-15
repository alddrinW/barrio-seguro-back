import { Request, Response, NextFunction } from "express";
import { CareService as S } from "./care.service.js";
import { sendSuccess } from "../../utils/response.utils.js";
import { actorFromReq } from "../../utils/access.js";

type H = (req: Request, res: Response) => Promise<unknown>;
const wrap = (fn: H) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    await fn(req, res);
  } catch (e) {
    next(e);
  }
};
const p = (req: Request, k: string) => String(req.params[k]);

export class CareController {
  static createVulnerablePerson = wrap(async (req, res) =>
    sendSuccess(res, await S.createVulnerablePerson(actorFromReq(req), req.body, req.ip), 201, "Persona vulnerable registrada con resguardo confidencial")
  );
  static listVulnerablePersons = wrap(async (req, res) =>
    sendSuccess(res, await S.listVulnerablePersons(actorFromReq(req), req.validatedQuery?.sectorId), 200, "Padron reservado de personas vulnerables recuperado")
  );
  static getVulnerablePersonById = wrap(async (req, res) =>
    sendSuccess(res, await S.getVulnerablePersonById(actorFromReq(req), p(req, "id")), 200, "Registro de persona vulnerable recuperado")
  );
  static addSupportContact = wrap(async (req, res) =>
    sendSuccess(res, await S.addSupportContact(actorFromReq(req), p(req, "id"), req.body, req.ip), 201, "Contacto de apoyo registrado")
  );
  static updateSupportContact = wrap(async (req, res) =>
    sendSuccess(res, await S.updateSupportContact(actorFromReq(req), p(req, "id"), p(req, "contactId"), req.body, req.ip), 200, "Contacto de apoyo actualizado")
  );
  static deleteSupportContact = wrap(async (req, res) =>
    sendSuccess(res, await S.deleteSupportContact(actorFromReq(req), p(req, "id"), p(req, "contactId"), req.ip), 200, "Contacto de apoyo eliminado")
  );

  static createHelpRequest = wrap(async (req, res) =>
    sendSuccess(res, await S.createHelpRequest(actorFromReq(req), req.body, req.ip), 201, "Solicitud de ayuda registrada")
  );
  static listHelpRequests = wrap(async (req, res) => {
    const r = await S.listHelpRequests(actorFromReq(req), req.validatedQuery);
    sendSuccess(res, r.items, 200, "Solicitudes de ayuda", r.pagination);
  });
  static updateHelpRequest = wrap(async (req, res) =>
    sendSuccess(res, await S.updateHelpRequest(actorFromReq(req), p(req, "id"), req.body, req.ip), 200, "Solicitud de ayuda actualizada")
  );

  static listInstitutionalContacts = wrap(async (req, res) => {
    const r = await S.listInstitutionalContacts(actorFromReq(req), req.validatedQuery);
    sendSuccess(res, r.items, 200, "Contactos institucionales", r.pagination);
  });
  static createInstitutionalContact = wrap(async (req, res) =>
    sendSuccess(res, await S.createInstitutionalContact(actorFromReq(req), req.body, req.ip), 201, "Contacto institucional registrado")
  );
  static updateInstitutionalContact = wrap(async (req, res) =>
    sendSuccess(res, await S.updateInstitutionalContact(actorFromReq(req), p(req, "id"), req.body, req.ip), 200, "Contacto institucional actualizado")
  );

  static getDomesticViolenceDirectory = wrap(async (_req, res) =>
    sendSuccess(res, await S.getDomesticViolenceDirectory(), 200, "Directorio de atencion en violencia intrafamiliar recuperado")
  );
  static getUsefulContacts = wrap(async (req, res) =>
    sendSuccess(res, await S.getUsefulContacts(actorFromReq(req), req.validatedQuery?.sectorId), 200, "Directorio de contactos utiles recuperado")
  );
}
