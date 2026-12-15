-- AlterTable
ALTER TABLE "users" ADD COLUMN     "consentAcceptedAt" TIMESTAMP(3),
ADD COLUMN     "consentVersion" TEXT,
ADD COLUMN     "householdName" TEXT,
ADD COLUMN     "householdRelation" TEXT,
ADD COLUMN     "householdSize" INTEGER,
ADD COLUMN     "passwordChangedAt" TIMESTAMP(3),
ADD COLUMN     "tokenVersion" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "community_events" ADD COLUMN     "capacity" INTEGER,
ADD COLUMN     "organizerName" TEXT,
ADD COLUMN     "visibility" TEXT NOT NULL DEFAULT 'PUBLICO';

-- AlterTable
ALTER TABLE "vacant_houses" ADD COLUMN     "assignedAt" TIMESTAMP(3),
ADD COLUMN     "assignedById" TEXT,
ADD COLUMN     "assignedToId" TEXT,
ADD COLUMN     "assignmentNote" TEXT,
ADD COLUMN     "houseName" TEXT,
ADD COLUMN     "priority" TEXT,
ADD COLUMN     "reviewDecision" TEXT,
ADD COLUMN     "reviewReason" TEXT,
ADD COLUMN     "reviewedAt" TIMESTAMP(3),
ADD COLUMN     "reviewedById" TEXT,
ADD COLUMN     "trustedPhones" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "watchFrequency" TEXT,
ADD COLUMN     "watchFrom" TIMESTAMP(3),
ADD COLUMN     "watchUntil" TIMESTAMP(3),
ALTER COLUMN "status" SET DEFAULT 'EN_REVISION';

-- AlterTable
ALTER TABLE "vacant_house_logs" ADD COLUMN     "checkedItems" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "nextReviewAt" TIMESTAMP(3),
ADD COLUMN     "photoUrl" TEXT,
ADD COLUMN     "visitedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "incident_derivations" ADD COLUMN     "assignedAuthorityId" TEXT,
ADD COLUMN     "officerInCharge" TEXT,
ADD COLUMN     "respondedById" TEXT;

-- AlterTable
ALTER TABLE "emergency_alerts" ADD COLUMN     "escalatedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "user_notification_configs" ADD COLUMN     "barrioNoticesEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "linkedBarriosEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "minUrgency" TEXT NOT NULL DEFAULT 'BAJA',
ADD COLUMN     "ownNoticesEnabled" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "vulnerable_support_contacts" ADD COLUMN     "accessScope" TEXT NOT NULL DEFAULT 'EMERGENCIAS',
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedById" TEXT,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "createdById" TEXT,
ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'APROBADO',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "community_groups" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "community_polls" ADD COLUMN     "statusChangedAt" TIMESTAMP(3),
ADD COLUMN     "statusChangedById" TEXT,
ADD COLUMN     "statusReason" TEXT;

-- AlterTable
ALTER TABLE "infrastructure_requests" ADD COLUMN     "attendedAt" TIMESTAMP(3),
ADD COLUMN     "municipalReference" TEXT,
ADD COLUMN     "presentedAt" TIMESTAMP(3),
ADD COLUMN     "referenceUrl" TEXT,
ADD COLUMN     "statusNote" TEXT;

-- CreateTable
CREATE TABLE "vacant_house_access" (
    "id" TEXT NOT NULL,
    "vacantHouseId" TEXT NOT NULL,
    "userId" TEXT,
    "fullName" TEXT NOT NULL,
    "phone" TEXT,
    "relationship" TEXT,
    "grantedById" TEXT NOT NULL,
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),
    "revokedById" TEXT,

    CONSTRAINT "vacant_house_access_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vacant_house_inspection_notes" (
    "id" TEXT NOT NULL,
    "inspectionId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vacant_house_inspection_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "emergency_recipients" (
    "id" TEXT NOT NULL,
    "emergencyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "channel" TEXT NOT NULL DEFAULT 'PUSH',
    "notifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "emergency_recipients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "emergency_status_logs" (
    "id" TEXT NOT NULL,
    "emergencyId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "note" TEXT,
    "actorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "emergency_status_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "requestedIp" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rate_limit_hits" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rate_limit_hits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "uploaded_files" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "sectorId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "originalName" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "sha256" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "uploaded_files_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "household_members" (
    "id" TEXT NOT NULL,
    "sectorId" TEXT NOT NULL,
    "familyUnitCode" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "relation" TEXT NOT NULL,
    "birthYear" INTEGER,
    "nationalId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "household_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "help_requests" (
    "id" TEXT NOT NULL,
    "sectorId" TEXT NOT NULL,
    "requestedById" TEXT NOT NULL,
    "vulnerablePersonId" TEXT,
    "helpType" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "safeContactName" TEXT NOT NULL,
    "safeContactPhone" TEXT NOT NULL,
    "preferredSchedule" TEXT NOT NULL,
    "consentGiven" BOOLEAN NOT NULL,
    "consentAt" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ABIERTA',
    "assignedToId" TEXT,
    "assignedAt" TIMESTAMP(3),
    "assignedById" TEXT,
    "accessRevokedAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "help_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "institutional_contacts" (
    "id" TEXT NOT NULL,
    "sectorId" TEXT,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "address" TEXT,
    "schedule" TEXT,
    "status" TEXT NOT NULL DEFAULT 'BORRADOR',
    "officialSourceUrl" TEXT,
    "sourceCheckedAt" TIMESTAMP(3),
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "institutional_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_items" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "vacant_house_access_vacantHouseId_idx" ON "vacant_house_access"("vacantHouseId");

-- CreateIndex
CREATE INDEX "vacant_house_access_userId_idx" ON "vacant_house_access"("userId");

-- CreateIndex
CREATE INDEX "vacant_house_inspection_notes_inspectionId_idx" ON "vacant_house_inspection_notes"("inspectionId");

-- CreateIndex
CREATE INDEX "emergency_recipients_userId_idx" ON "emergency_recipients"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "emergency_recipients_emergencyId_userId_key" ON "emergency_recipients"("emergencyId", "userId");

-- CreateIndex
CREATE INDEX "emergency_status_logs_emergencyId_idx" ON "emergency_status_logs"("emergencyId");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_tokenHash_key" ON "password_reset_tokens"("tokenHash");

-- CreateIndex
CREATE INDEX "password_reset_tokens_userId_idx" ON "password_reset_tokens"("userId");

-- CreateIndex
CREATE INDEX "rate_limit_hits_key_createdAt_idx" ON "rate_limit_hits"("key", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "uploaded_files_storageKey_key" ON "uploaded_files"("storageKey");

-- CreateIndex
CREATE INDEX "uploaded_files_ownerId_idx" ON "uploaded_files"("ownerId");

-- CreateIndex
CREATE INDEX "household_members_sectorId_familyUnitCode_idx" ON "household_members"("sectorId", "familyUnitCode");

-- CreateIndex
CREATE INDEX "help_requests_sectorId_idx" ON "help_requests"("sectorId");

-- CreateIndex
CREATE INDEX "help_requests_assignedToId_idx" ON "help_requests"("assignedToId");

-- CreateIndex
CREATE INDEX "institutional_contacts_sectorId_status_idx" ON "institutional_contacts"("sectorId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "catalog_items_type_code_key" ON "catalog_items"("type", "code");

-- AddForeignKey
ALTER TABLE "vacant_house_access" ADD CONSTRAINT "vacant_house_access_vacantHouseId_fkey" FOREIGN KEY ("vacantHouseId") REFERENCES "vacant_houses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vacant_house_inspection_notes" ADD CONSTRAINT "vacant_house_inspection_notes_inspectionId_fkey" FOREIGN KEY ("inspectionId") REFERENCES "vacant_house_logs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emergency_recipients" ADD CONSTRAINT "emergency_recipients_emergencyId_fkey" FOREIGN KEY ("emergencyId") REFERENCES "emergency_alerts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emergency_status_logs" ADD CONSTRAINT "emergency_status_logs_emergencyId_fkey" FOREIGN KEY ("emergencyId") REFERENCES "emergency_alerts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "uploaded_files" ADD CONSTRAINT "uploaded_files_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- ============================================================
-- Migracion de datos (sin borrar registros)
-- ============================================================
-- Estados legados de vivienda vacia -> estados V2
UPDATE "vacant_houses" SET "status" = 'EN_REVISION' WHERE "status" = 'REGISTRADA';
UPDATE "vacant_houses" SET "status" = 'FINALIZADA' WHERE "status" = 'CANCELADA';

-- Eventos: visibilidad derivada del booleano existente
UPDATE "community_events" SET "visibility" = CASE WHEN "isPublic" THEN 'PUBLICO' ELSE 'SOLO_BARRIO' END;

-- Catalogos por defecto (seccion 6, pendientes de confirmacion)
INSERT INTO "catalog_items" ("id", "type", "code", "label", "sortOrder", "isActive", "createdAt", "updatedAt") VALUES
  (gen_random_uuid(), 'INCIDENT_CATEGORY', 'SEGURIDAD', 'Seguridad', 1, true, NOW(), NOW()),
  (gen_random_uuid(), 'INCIDENT_CATEGORY', 'VIALIDAD', 'Calles y tránsito', 2, true, NOW(), NOW()),
  (gen_random_uuid(), 'INCIDENT_CATEGORY', 'SERVICIOS', 'Servicios', 3, true, NOW(), NOW()),
  (gen_random_uuid(), 'INCIDENT_CATEGORY', 'CONVIVENCIA', 'Convivencia', 4, true, NOW(), NOW()),
  (gen_random_uuid(), 'INCIDENT_CATEGORY', 'EMERGENCIA', 'Emergencia', 5, true, NOW(), NOW()),
  (gen_random_uuid(), 'INCIDENT_CATEGORY', 'OTRO', 'Otros', 6, true, NOW(), NOW()),
  (gen_random_uuid(), 'INCIDENT_SEVERITY', 'BAJA', 'Baja', 1, true, NOW(), NOW()),
  (gen_random_uuid(), 'INCIDENT_SEVERITY', 'MEDIA', 'Media', 2, true, NOW(), NOW()),
  (gen_random_uuid(), 'INCIDENT_SEVERITY', 'ALTA', 'Alta', 3, true, NOW(), NOW()),
  (gen_random_uuid(), 'INCIDENT_SEVERITY', 'CRITICA', 'Crítica', 4, true, NOW(), NOW())
ON CONFLICT ("type", "code") DO NOTHING;
