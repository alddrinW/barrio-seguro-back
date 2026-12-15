import nodemailer from "nodemailer";
import { ENV } from "../config/env.js";

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

function getTransporter() {
  if (!ENV.SMTP_HOST) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: ENV.SMTP_HOST,
      port: ENV.SMTP_PORT,
      secure: ENV.SMTP_PORT === 465,
      auth: ENV.SMTP_USER ? { user: ENV.SMTP_USER, pass: ENV.SMTP_PASS } : undefined
    });
  }
  return transporter;
}

/**
 * Envia un correo transaccional. Si no hay SMTP configurado:
 * - en development muestra el contenido en consola para pruebas manuales;
 * - en otros entornos solo registra que no se pudo enviar (sin el contenido).
 */
export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  const t = getTransporter();
  if (!t) {
    if (ENV.NODE_ENV === "development") {
      console.info(`[MAIL:DEV] Para: ${to}\nAsunto: ${subject}\n${text}`);
    } else if (ENV.NODE_ENV !== "test") {
      console.warn(`[MAIL] SMTP_HOST no configurado: no se envio "${subject}"`);
    }
    return false;
  }
  try {
    await t.sendMail({ from: ENV.SMTP_FROM, to, subject, text });
    return true;
  } catch (err) {
    console.error("[MAIL] Error enviando correo:", (err as Error).message);
    return false;
  }
}
