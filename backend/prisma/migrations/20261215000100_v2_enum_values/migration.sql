-- Nuevos estados de vivienda vacia (V2). Se agregan en una migracion propia
-- porque PostgreSQL no permite usar un valor de enum en la misma transaccion en que se crea.
ALTER TYPE "VacantHouseStatus" ADD VALUE IF NOT EXISTS 'SIN_VIGILANCIA';
ALTER TYPE "VacantHouseStatus" ADD VALUE IF NOT EXISTS 'EN_REVISION';
ALTER TYPE "VacantHouseStatus" ADD VALUE IF NOT EXISTS 'RECHAZADA';
