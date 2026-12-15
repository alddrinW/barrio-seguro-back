import dotenv from "dotenv";

dotenv.config();

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: parseInt(process.env.PORT || "5000", 10),
  DATABASE_URL: process.env.DATABASE_URL || "",
  JWT_SECRET: process.env.JWT_SECRET || "barrio-seguro-default-secret-key-change-me",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "24h",
  CORS_ORIGIN: process.env.CORS_ORIGIN || "*",

  // URL publica del backend (para construir URLs de archivos) y del frontend (enlaces de correo)
  APP_PUBLIC_URL: (process.env.APP_PUBLIC_URL || "http://localhost:5000").replace(/\/$/, ""),
  FRONTEND_URL: (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, ""),

  // Archivos privados
  UPLOAD_DIR: process.env.UPLOAD_DIR || "storage/uploads",
  UPLOAD_MAX_IMAGE_MB: parseInt(process.env.UPLOAD_MAX_IMAGE_MB || "8", 10),
  UPLOAD_MAX_AUDIO_MB: parseInt(process.env.UPLOAD_MAX_AUDIO_MB || "15", 10),
  UPLOAD_MAX_VIDEO_MB: parseInt(process.env.UPLOAD_MAX_VIDEO_MB || "50", 10),
  SIGNED_URL_TTL_SECONDS: parseInt(process.env.SIGNED_URL_TTL_SECONDS || "900", 10),
  UPLOAD_SIGNING_SECRET: process.env.UPLOAD_SIGNING_SECRET || process.env.JWT_SECRET || "barrio-seguro-default-secret-key-change-me",

  // Recuperacion de contraseña
  PASSWORD_RESET_TTL_MINUTES: parseInt(process.env.PASSWORD_RESET_TTL_MINUTES || "30", 10),
  SMTP_HOST: process.env.SMTP_HOST || "",
  SMTP_PORT: parseInt(process.env.SMTP_PORT || "587", 10),
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  SMTP_FROM: process.env.SMTP_FROM || "Barrio Seguro <no-reply@barrioseguro.ec>",

  // Reglas de negocio configurables
  INFRA_SIGNATURES_GOAL: parseInt(process.env.INFRA_SIGNATURES_GOAL || "30", 10),
  EMERGENCY_ESCALATION_SECONDS: parseInt(process.env.EMERGENCY_ESCALATION_SECONDS || "60", 10)
};
