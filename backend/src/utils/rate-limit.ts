import { Request, Response, NextFunction } from "express";
import { prisma } from "../config/database.js";
import { sendError } from "./response.utils.js";

/**
 * Limitador persistente en PostgreSQL (sin estado en memoria), por IP y nombre de regla.
 */
export function dbRateLimit(name: string, maxHits: number, windowMs: number) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ip = req.ip || req.socket.remoteAddress || "desconocida";
      const key = `${name}:${ip}`;
      const since = new Date(Date.now() - windowMs);
      const hits = await prisma.rateLimitHit.count({ where: { key, createdAt: { gte: since } } });
      if (hits >= maxHits) {
        res.setHeader("Retry-After", Math.ceil(windowMs / 1000).toString());
        sendError(res, 429, "Demasiados intentos. Intente nuevamente mas tarde.");
        return;
      }
      await prisma.rateLimitHit.create({ data: { key } });
      // Limpieza oportunista de registros vencidos de esta regla
      if (Math.random() < 0.05) {
        await prisma.rateLimitHit.deleteMany({ where: { key: { startsWith: `${name}:` }, createdAt: { lt: since } } });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}
