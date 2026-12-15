import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { prisma } from "../../config/database.js";
import { ENV } from "../../config/env.js";
import { Actor, isStaffOfSector, isSuperadmin, isAuthority } from "../../utils/access.js";
import { badRequest, forbidden, notFound } from "../../utils/http-error.js";

type Kind = "FOTO" | "AUDIO" | "VIDEO";

const ALLOWED: Record<string, { kind: Kind; ext: string }> = {
  "image/jpeg": { kind: "FOTO", ext: "jpg" },
  "image/png": { kind: "FOTO", ext: "png" },
  "image/webp": { kind: "FOTO", ext: "webp" },
  "image/heic": { kind: "FOTO", ext: "heic" },
  "audio/mpeg": { kind: "AUDIO", ext: "mp3" },
  "audio/mp4": { kind: "AUDIO", ext: "m4a" },
  "audio/aac": { kind: "AUDIO", ext: "aac" },
  "audio/ogg": { kind: "AUDIO", ext: "ogg" },
  "audio/webm": { kind: "AUDIO", ext: "weba" },
  "audio/wav": { kind: "AUDIO", ext: "wav" },
  "video/mp4": { kind: "VIDEO", ext: "mp4" },
  "video/webm": { kind: "VIDEO", ext: "webm" },
  "video/quicktime": { kind: "VIDEO", ext: "mov" }
};

export const MAX_UPLOAD_BYTES = Math.max(ENV.UPLOAD_MAX_IMAGE_MB, ENV.UPLOAD_MAX_AUDIO_MB, ENV.UPLOAD_MAX_VIDEO_MB) * 1024 * 1024;

function limitFor(kind: Kind) {
  const mb = kind === "FOTO" ? ENV.UPLOAD_MAX_IMAGE_MB : kind === "AUDIO" ? ENV.UPLOAD_MAX_AUDIO_MB : ENV.UPLOAD_MAX_VIDEO_MB;
  return mb * 1024 * 1024;
}

/** Comprueba la firma binaria del archivo para que no baste con cambiar el Content-Type */
function matchesSignature(mime: string, buf: Buffer): boolean {
  const ascii = (start: number, end: number) => buf.subarray(start, end).toString("latin1");
  switch (mime) {
    case "image/jpeg":
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case "image/png":
      return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "image/webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    case "audio/wav":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WAVE";
    case "image/heic":
    case "audio/mp4":
    case "video/mp4":
    case "video/quicktime":
      return ascii(4, 8) === "ftyp";
    case "audio/webm":
    case "video/webm":
      return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
    case "audio/ogg":
      return ascii(0, 4) === "OggS";
    case "audio/mpeg":
      return ascii(0, 3) === "ID3" || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0);
    case "audio/aac":
      return buf[0] === 0xff && (buf[1] & 0xf6) === 0xf0;
    default:
      return false;
  }
}

function sign(id: string, exp: number) {
  return crypto.createHmac("sha256", ENV.UPLOAD_SIGNING_SECRET).update(`${id}.${exp}`).digest("hex");
}

export function stableFileUrl(id: string) {
  return `${ENV.APP_PUBLIC_URL}/api/uploads/${id}`;
}

export function signedFileUrl(id: string) {
  const exp = Math.floor(Date.now() / 1000) + ENV.SIGNED_URL_TTL_SECONDS;
  return {
    signedUrl: `${ENV.APP_PUBLIC_URL}/api/uploads/${id}/content?exp=${exp}&sig=${sign(id, exp)}`,
    expiresAt: new Date(exp * 1000).toISOString()
  };
}

const UUID_RE = /\/api\/uploads\/([0-9a-f-]{36})(?:$|[/?#])/i;

/** Si la URL apunta a un archivo propio del sistema, devuelve su id */
export function uploadIdFromUrl(url: string): string | null {
  const m = url.match(UUID_RE);
  return m ? m[1] : null;
}

export class UploadsService {
  static async store(actor: Actor, file?: Express.Multer.File) {
    if (!file) throw badRequest("Debe adjuntar un archivo en el campo 'file'");
    const allowed = ALLOWED[file.mimetype];
    if (!allowed) {
      throw badRequest(`Tipo de archivo no permitido (${file.mimetype}). Se aceptan foto (jpg, png, webp, heic), audio (mp3, m4a, aac, ogg, webm, wav) y video (mp4, webm, mov)`);
    }
    if (file.size > limitFor(allowed.kind)) {
      throw badRequest(`El archivo supera el tamaño maximo para ${allowed.kind} (${limitFor(allowed.kind) / 1024 / 1024} MB)`);
    }
    if (!matchesSignature(file.mimetype, file.buffer)) {
      throw badRequest("El contenido del archivo no corresponde al tipo declarado");
    }

    const id = crypto.randomUUID();
    const now = new Date();
    const storageKey = path.posix.join(
      String(now.getUTCFullYear()),
      String(now.getUTCMonth() + 1).padStart(2, "0"),
      `${id}.${allowed.ext}`
    );
    const absPath = path.resolve(ENV.UPLOAD_DIR, storageKey);
    await fs.mkdir(path.dirname(absPath), { recursive: true });
    await fs.writeFile(absPath, file.buffer, { flag: "wx" });

    const record = await prisma.uploadedFile.create({
      data: {
        id,
        ownerId: actor.userId,
        sectorId: actor.sectorId,
        kind: allowed.kind,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        originalName: file.originalname.slice(0, 200),
        storageKey,
        sha256: crypto.createHash("sha256").update(file.buffer).digest("hex")
      }
    });

    return {
      id: record.id,
      kind: record.kind,
      mimeType: record.mimeType,
      sizeBytes: record.sizeBytes,
      url: stableFileUrl(record.id),
      ...signedFileUrl(record.id)
    };
  }

  /** Reglas de lectura: dueño, superadmin, personal o autoridad del sector, o autoridad asignada a un caso que lo usa */
  static async canRead(actor: Actor, fileId: string) {
    const file = await prisma.uploadedFile.findUnique({ where: { id: fileId } });
    if (!file) throw notFound("Archivo no encontrado");
    if (file.ownerId === actor.userId || isSuperadmin(actor)) return file;
    if (isStaffOfSector(actor, file.sectorId)) return file;
    if (isAuthority(actor)) {
      if (actor.sectorId === file.sectorId) return file;
      const assigned = await prisma.incidentDerivation.findFirst({
        where: { assignedAuthorityId: actor.userId, incident: { evidenceUrls: { has: stableFileUrl(file.id) } } },
        select: { id: true }
      });
      if (assigned) return file;
    }
    throw forbidden("No tiene acceso a este archivo");
  }

  static async getMetadata(actor: Actor, fileId: string) {
    const file = await UploadsService.canRead(actor, fileId);
    return {
      id: file.id,
      kind: file.kind,
      mimeType: file.mimeType,
      sizeBytes: file.sizeBytes,
      createdAt: file.createdAt,
      url: stableFileUrl(file.id),
      ...signedFileUrl(file.id)
    };
  }

  static async resolveSigned(fileId: string, exp: number, sig: string) {
    if (!Number.isFinite(exp) || exp * 1000 < Date.now()) throw forbidden("Enlace vencido");
    const expected = sign(fileId, exp);
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      throw forbidden("Firma invalida");
    }
    const file = await prisma.uploadedFile.findUnique({ where: { id: fileId } });
    if (!file) throw notFound("Archivo no encontrado");
    return { file, absPath: path.resolve(ENV.UPLOAD_DIR, file.storageKey) };
  }

  /**
   * Valida que las URLs de archivos internos pertenezcan al usuario (evita adjuntar archivos ajenos).
   * Las URLs externas se aceptan tal cual (contrato anterior).
   */
  static async assertOwnedUrls(actor: Actor, urls: string[] | undefined) {
    if (!urls?.length) return;
    const ids = urls.map(uploadIdFromUrl).filter((x): x is string => !!x);
    if (!ids.length) return;
    const owned = await prisma.uploadedFile.count({ where: { id: { in: ids }, ownerId: actor.userId } });
    if (owned !== new Set(ids).size) {
      throw forbidden("Solo puede adjuntar archivos que usted mismo subio");
    }
  }
}
