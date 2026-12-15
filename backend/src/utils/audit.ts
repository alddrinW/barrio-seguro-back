import { Prisma } from "@prisma/client";
import { prisma } from "../config/database.js";

type Client = Prisma.TransactionClient | typeof prisma;

export async function audit(
  client: Client,
  entry: {
    sectorId?: string | null;
    userId?: string | null;
    action: string;
    entity: string;
    entityId?: string | null;
    ipAddress?: string | null;
    details?: Prisma.InputJsonValue;
  }
) {
  await client.auditLog.create({
    data: {
      sectorId: entry.sectorId ?? null,
      userId: entry.userId ?? null,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId ?? null,
      ipAddress: entry.ipAddress ?? null,
      details: entry.details
    }
  });
}
