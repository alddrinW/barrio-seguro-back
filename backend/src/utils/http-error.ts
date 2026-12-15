/**
 * Error HTTP tipado compatible con el manejador centralizado (statusCode + message).
 */
export class HttpError extends Error {
  statusCode: number;
  details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export const badRequest = (msg: string, details?: unknown) => new HttpError(400, msg, details);
export const unauthorized = (msg = "No autenticado") => new HttpError(401, msg);
export const forbidden = (msg = "No posee permisos sobre este recurso") => new HttpError(403, msg);
export const notFound = (msg = "Recurso no encontrado") => new HttpError(404, msg);
export const conflict = (msg: string, details?: unknown) => new HttpError(409, msg, details);
