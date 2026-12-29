-- Limpieza segura de datos semilla en "Bird" antes de reemplazar el enum PlumageType.
-- Se anulan primero las FKs autoreferenciales (fatherId/motherId tienen ON DELETE RESTRICT).
-- Las tablas de autenticación ("User", "Account", "Session", "Passkey", "Verification") no se modifican.
UPDATE "Bird" SET "fatherId" = NULL, "motherId" = NULL;
DELETE FROM "Bird";

-- Reemplazar enum PlumageType con los 7 arquetipos confirmados
CREATE TYPE "PlumageType_new" AS ENUM (
  'ZAMBO_COLORADO',
  'ZAMBO_NEGRO',
  'JIRO',
  'JABAO_CENIZO',
  'JABAO_DORADO',
  'MARANON',
  'PINTO'
);

ALTER TABLE "Bird" ALTER COLUMN "plumage" DROP DEFAULT;

ALTER TABLE "Bird"
  ALTER COLUMN "plumage" TYPE "PlumageType_new"
  USING ('ZAMBO_COLORADO'::"PlumageType_new");

ALTER TYPE "PlumageType" RENAME TO "PlumageType_old";
ALTER TYPE "PlumageType_new" RENAME TO "PlumageType";
DROP TYPE "PlumageType_old";

ALTER TABLE "Bird" ALTER COLUMN "plumage" SET DEFAULT 'ZAMBO_COLORADO';
