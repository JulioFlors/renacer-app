-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "BirdSex" AS ENUM ('MALE', 'FEMALE');

-- CreateEnum
CREATE TYPE "BirdStatus" AS ENUM ('ACTIVE', 'DECOMMISSIONED');

-- CreateEnum
CREATE TYPE "DecommissionReason" AS ENUM ('DIED_IN_FIGHT', 'DIED_ILLNESS', 'DIED_ACCIDENT', 'DIED_NATURAL', 'SOLD', 'GIFTED', 'LOST_STOLEN', 'OTHER');

-- CreateEnum
CREATE TYPE "PlumageType" AS ENUM ('COLORADO', 'GIRO', 'NEGRO_CENIZO', 'PINTO_GALLINO', 'JABAO');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "idToken" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Bird" (
    "id" TEXT NOT NULL,
    "lockNumber" TEXT,
    "plateNumber" TEXT,
    "markNumber" TEXT,
    "sex" "BirdSex" NOT NULL,
    "name" TEXT,
    "plumage" "PlumageType" NOT NULL DEFAULT 'COLORADO',
    "plumageDetail" TEXT,
    "bloodline" TEXT,
    "weightGrams" DOUBLE PRECISION,
    "recordDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "status" "BirdStatus" NOT NULL DEFAULT 'ACTIVE',
    "decommissionReason" "DecommissionReason",
    "decommissionedAt" TIMESTAMP(3),
    "decommissionNotes" TEXT,
    "fatherId" TEXT,
    "motherId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Bird_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Session_token_key" ON "Session"("token");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "Account_userId_idx" ON "Account"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Account_providerId_accountId_key" ON "Account"("providerId", "accountId");

-- CreateIndex
CREATE UNIQUE INDEX "Bird_lockNumber_key" ON "Bird"("lockNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Bird_plateNumber_key" ON "Bird"("plateNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Bird_markNumber_key" ON "Bird"("markNumber");

-- CreateIndex
CREATE INDEX "Bird_status_idx" ON "Bird"("status");

-- CreateIndex
CREATE INDEX "Bird_sex_idx" ON "Bird"("sex");

-- CreateIndex
CREATE INDEX "Bird_plumage_idx" ON "Bird"("plumage");

-- CreateIndex
CREATE INDEX "Bird_fatherId_idx" ON "Bird"("fatherId");

-- CreateIndex
CREATE INDEX "Bird_motherId_idx" ON "Bird"("motherId");

-- CreateIndex
CREATE INDEX "Bird_recordDate_idx" ON "Bird"("recordDate");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bird" ADD CONSTRAINT "Bird_fatherId_fkey" FOREIGN KEY ("fatherId") REFERENCES "Bird"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bird" ADD CONSTRAINT "Bird_motherId_fkey" FOREIGN KEY ("motherId") REFERENCES "Bird"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
