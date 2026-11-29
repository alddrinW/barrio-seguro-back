import { Response } from "express";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string | unknown;
  meta?: Record<string, unknown>;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  arg3: number | string = 200,
  arg4?: string | number,
  meta?: Record<string, unknown>
): Response {
  let statusCode = 200;
  let message: string | undefined;

  if (typeof arg3 === "number") {
    statusCode = arg3;
    if (typeof arg4 === "string") {
      message = arg4;
    }
  } else if (typeof arg3 === "string") {
    message = arg3;
    if (typeof arg4 === "number") {
      statusCode = arg4;
    }
  }

  const payload: ApiResponse<T> = {
    success: true,
    data
  };

  if (message) payload.message = message;
  if (meta) payload.meta = meta;

  return res.status(statusCode).json(payload);
}

export function sendError(
  res: Response,
  statusCode = 400,
  message = "Ha ocurrido un error en la solicitud",
  errorDetails?: unknown
): Response {
  const payload: ApiResponse = {
    success: false,
    message
  };

  if (errorDetails) payload.error = errorDetails;

  return res.status(statusCode).json(payload);
}
