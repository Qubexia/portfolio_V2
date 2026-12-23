-- CreateTable
CREATE TABLE "Doc" (
    "key" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Doc_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "Version" (
    "id" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "n" INTEGER NOT NULL,
    "what" TEXT[],
    "data" JSONB NOT NULL,

    CONSTRAINT "Version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL DEFAULT '',
    "to" TEXT NOT NULL DEFAULT '',
    "src" TEXT NOT NULL DEFAULT 'form',
    "what" TEXT[],
    "stage" TEXT NOT NULL DEFAULT '',
    "when" TEXT NOT NULL DEFAULT '',
    "note" TEXT NOT NULL DEFAULT '',
    "lang" TEXT NOT NULL DEFAULT 'ar',
    "talk" JSONB NOT NULL DEFAULT '[]',
    "st" TEXT NOT NULL DEFAULT 'new',
    "notes" JSONB NOT NULL DEFAULT '[]',
    "due" TEXT NOT NULL DEFAULT '',
    "who" TEXT NOT NULL DEFAULT '',
    "reply" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Miss" (
    "q" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Miss_pkey" PRIMARY KEY ("q")
);

-- CreateIndex
CREATE INDEX "Lead_at_idx" ON "Lead"("at");

-- Keep everything the previous dashboard held. `npm run db:seed` turns it into an overlay, and the row stays as a backup.
INSERT INTO "Doc" ("key", "data", "updatedAt")
SELECT 'old-content', jsonb_build_object(
    'site', (SELECT "data" FROM "Site" WHERE "id" = 1),
    'projects', COALESCE((SELECT jsonb_agg(to_jsonb(p) ORDER BY p."position", p."id") FROM "Project" p), '[]'::jsonb)
), CURRENT_TIMESTAMP
WHERE EXISTS (SELECT 1 FROM "Site") OR EXISTS (SELECT 1 FROM "Project");

-- DropTable
DROP TABLE "Project";

-- DropTable
DROP TABLE "Site";
