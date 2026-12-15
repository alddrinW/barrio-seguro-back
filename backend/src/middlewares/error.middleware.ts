import { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/response.utils.js";

/**
 * Middleware centralizado de gestion de errores y excepciones no controladas
 */
export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Error interno del servidor";

  // Errores conocidos de Prisma
  if (!err.statusCode && err?.code === "P2002") {
    statusCode = 409;
    message = "El registro ya existe (valor duplicado)";
  } else if (!err.statusCode && err?.code === "P2025") {
    statusCode = 404;
    message = "Recurso no encontrado";
  } else if (err?.type === "entity.parse.failed") {
    statusCode = 400;
    message = "JSON mal formado";
  } else if (statusCode === 500) {
    console.error(`[ERROR HTTP 500]: ${req.method} ${req.originalUrl}`, err);
    message = process.env.NODE_ENV === "development" ? message : "Error interno del servidor";
  }

  // Registro en consola para depuracion en desarrollo
  if (process.env.NODE_ENV === "development") {
    console.error(`[ERROR HTTP ${statusCode}]: ${req.method} ${req.originalUrl}`);
    console.error(err);
  }

  sendError(
    res,
    statusCode,
    message,
    err.details ?? (process.env.NODE_ENV === "development" ? err.stack : undefined)
  );
}
