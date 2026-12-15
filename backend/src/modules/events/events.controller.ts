import { Request, Response, NextFunction } from "express";
import { EventsService } from "./events.service.js";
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
const id = (req: Request) => String(req.params.id);

export class EventsController {
  static create = wrap(async (req, res) =>
    sendSuccess(res, await EventsService.create(req.body, actorFromReq(req), req.ip), 201, "Evento comunitario creado exitosamente")
  );
  static update = wrap(async (req, res) =>
    sendSuccess(res, await EventsService.update(id(req), req.body, actorFromReq(req), req.ip), 200, "Evento actualizado")
  );
  static listAll = wrap(async (req, res) => {
    const r = await EventsService.listAll(actorFromReq(req), req.validatedQuery);
    sendSuccess(res, r.items, 200, "Eventos", r.pagination);
  });
  static listMine = wrap(async (req, res) => {
    const r = await EventsService.listMine(actorFromReq(req), req.validatedQuery);
    sendSuccess(res, r.items, 200, "Mis eventos", r.pagination);
  });
  static getById = wrap(async (req, res) => sendSuccess(res, await EventsService.getById(id(req), actorFromReq(req)), 200));
  static attend = wrap(async (req, res) =>
    sendSuccess(res, await EventsService.attend(id(req), actorFromReq(req)), 200, "Asistencia confirmada al evento")
  );
  static cancelAttendance = wrap(async (req, res) =>
    sendSuccess(res, await EventsService.cancelAttendance(id(req), actorFromReq(req)), 200)
  );
  static updateStatus = wrap(async (req, res) =>
    sendSuccess(res, await EventsService.updateStatus(id(req), req.body.status, actorFromReq(req), req.body.reason, req.ip), 200, "Estado del evento modificado")
  );
  static attendees = wrap(async (req, res) => {
    const r = await EventsService.attendees(id(req), actorFromReq(req), req.validatedQuery);
    sendSuccess(res, { items: r.items, capacity: r.capacity }, 200, "Asistentes confirmados", r.pagination);
  });
}
