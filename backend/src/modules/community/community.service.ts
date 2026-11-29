import { prisma } from "../../config/database.js";

export class CommunityService {
  // --- GRUPOS BARRIALES (RF-33) ---
  static async createGroup(sectorId: string, data: { name: string; description?: string; category?: string }) {
    return prisma.communityGroup.create({
      data: {
        sectorId,
        name: data.name,
        description: data.description,
        category: data.category ?? "COMISION"
      }
    });
  }

  static async listGroups(sectorId: string) {
    return prisma.communityGroup.findMany({
      where: { sectorId },
      include: {
        members: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, role: true } }
          }
        }
      }
    });
  }

  // --- TABLERO DE ANUNCIOS (RF-36) ---
  static async createNotice(sectorId: string, authorId: string, data: { title: string; content: string; isPinned?: boolean; expiresAt?: string }) {
    return prisma.communityNotice.create({
      data: {
        sectorId,
        authorId,
        title: data.title,
        content: data.content,
        isPinned: data.isPinned ?? false,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null
      }
    });
  }

  static async listNotices(sectorId: string) {
    return prisma.communityNotice.findMany({
      where: { sectorId },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }]
    });
  }

  // --- CONSULTAS Y VOTACIONES (RF-35, RN-06) ---
  static async createPoll(
    sectorId: string,
    createdById: string,
    data: {
      title: string;
      description?: string;
      pollType?: string;
      closingDate: string;
      options: string[];
    }
  ) {
    const poll = await prisma.communityPoll.create({
      data: {
        sectorId,
        createdById,
        title: data.title,
        description: data.description,
        pollType: data.pollType ?? "BINARIA",
        closingDate: new Date(data.closingDate),
        status: "ABIERTA",
        options: {
          create: data.options.map((text) => ({ text, votesCount: 0 }))
        }
      },
      include: {
        options: true
      }
    });

    return poll;
  }

  static async listPolls(sectorId: string) {
    return prisma.communityPoll.findMany({
      where: { sectorId },
      include: {
        options: true,
        _count: { select: { voteRecords: true } }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  static async votePoll(pollId: string, userId: string, optionId: string) {
    const poll = await prisma.communityPoll.findUnique({
      where: { id: pollId }
    });

    if (!poll) {
      throw { statusCode: 404, message: "Consulta no encontrada" };
    }

    if (poll.status !== "ABIERTA" || new Date() > poll.closingDate) {
      throw { statusCode: 410, message: "El periodo de votacion ha concluido" };
    }

    // Verificar si ya emitio su voto (RN-06)
    const existingVote = await prisma.pollVoteRecord.findUnique({
      where: {
        pollId_userId: { pollId, userId }
      }
    });

    if (existingVote) {
      throw {
        statusCode: 409,
        message: "El vecino ya ha emitido su voto en esta consulta (Regla RN-06: 1 voto por persona)"
      };
    }

    const receiptCode = `VOT-${Date.now().toString().slice(-6)}`;

    const vote = await prisma.$transaction(async (tx) => {
      const record = await tx.pollVoteRecord.create({
        data: {
          pollId,
          userId,
          optionId,
          receiptCode
        }
      });

      await tx.pollOption.update({
        where: { id: optionId },
        data: { votesCount: { increment: 1 } }
      });

      return record;
    });

    return {
      pollId,
      receiptCode: vote.receiptCode,
      votedAt: vote.votedAt
    };
  }

  static async getPollResults(pollId: string) {
    const poll = await prisma.communityPoll.findUnique({
      where: { id: pollId },
      include: {
        options: true,
        _count: { select: { voteRecords: true } }
      }
    });

    if (!poll) {
      throw { statusCode: 404, message: "Consulta no encontrada" };
    }

    const totalVotes = poll._count.voteRecords;
    const optionsWithPercentage = poll.options.map((opt) => ({
      id: opt.id,
      text: opt.text,
      votesCount: opt.votesCount,
      percentage: totalVotes > 0 ? parseFloat(((opt.votesCount / totalVotes) * 100).toFixed(1)) : 0
    }));

    return {
      pollId: poll.id,
      title: poll.title,
      status: poll.status,
      closingDate: poll.closingDate,
      totalVotes,
      results: optionsWithPercentage
    };
  }

  // --- SOLICITUDES DE INFRAESTRUCTURA (RF-37) ---
  static async createInfrastructureRequest(
    sectorId: string,
    createdById: string,
    data: {
      title: string;
      description: string;
      category: string;
      latitude: number;
      longitude: number;
      signaturesGoal?: number;
      mediaUrls?: string[];
    }
  ) {
    const request = await prisma.infrastructureRequest.create({
      data: {
        sectorId,
        createdById,
        title: data.title,
        description: data.description,
        category: data.category,
        latitude: data.latitude,
        longitude: data.longitude,
        signaturesGoal: data.signaturesGoal ?? 30,
        currentSignaturesCount: 1,
        mediaUrls: data.mediaUrls,
        status: "RECOLECTANDO_FIRMAS",
        endorsements: {
          create: { userId: createdById }
        }
      }
    });

    return request;
  }

  static async listInfrastructureRequests(sectorId: string) {
    return prisma.infrastructureRequest.findMany({
      where: { sectorId },
      include: {
        endorsements: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true } }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  static async endorseInfrastructureRequest(requestId: string, userId: string) {
    const request = await prisma.infrastructureRequest.findUnique({
      where: { id: requestId }
    });

    if (!request) {
      throw { statusCode: 404, message: "Solicitud no encontrada" };
    }

    const existing = await prisma.infrastructureEndorsement.findUnique({
      where: {
        requestId_userId: { requestId, userId }
      }
    });

    if (existing) {
      throw { statusCode: 409, message: "El vecino ya ha respaldado esta solicitud de obra" };
    }

    const endorsement = await prisma.$transaction(async (tx) => {
      const end = await tx.infrastructureEndorsement.create({
        data: { requestId, userId }
      });

      const updated = await tx.infrastructureRequest.update({
        where: { id: requestId },
        data: { currentSignaturesCount: { increment: 1 } }
      });

      if (updated.currentSignaturesCount >= updated.signaturesGoal && updated.status === "RECOLECTANDO_FIRMAS") {
        await tx.infrastructureRequest.update({
          where: { id: requestId },
          data: { status: "META_ALCANZADA" }
        });
      }

      return end;
    });

    return endorsement;
  }

  static async generateDossier(requestId: string) {
    const request = await prisma.infrastructureRequest.findUnique({
      where: { id: requestId },
      include: {
        sector: true,
        endorsements: {
          include: {
            user: { select: { nationalId: true, firstName: true, lastName: true, address: true } }
          }
        }
      }
    });

    if (!request) {
      throw { statusCode: 404, message: "Solicitud no encontrada" };
    }

    const dossierNumber = `PLIEGO-INFRA-${new Date().getFullYear()}-${request.id.slice(-4).toUpperCase()}`;
    const dossierUrl = `https://storage.barrioseguro.ec/dossiers/${dossierNumber}.pdf`;

    const updated = await prisma.infrastructureRequest.update({
      where: { id: requestId },
      data: {
        dossierUrl,
        status: "DOCUMENTO_GENERADO"
      }
    });

    return {
      requestId: updated.id,
      dossierNumber,
      dossierUrl,
      totalSignaturesCollected: request.endorsements.length,
      status: updated.status,
      generatedAt: new Date()
    };
  }
}
