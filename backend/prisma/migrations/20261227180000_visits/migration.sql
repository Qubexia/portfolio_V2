-- CreateTable
CREATE TABLE "Hit" (
    "id" SERIAL NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "day" TEXT NOT NULL,
    "who" TEXT NOT NULL,
    "k" TEXT NOT NULL,
    "p" TEXT NOT NULL,
    "a" TEXT NOT NULL DEFAULT '',
    "n" INTEGER NOT NULL DEFAULT 0,
    "src" TEXT NOT NULL DEFAULT '',
    "cc" TEXT NOT NULL DEFAULT '',
    "dev" TEXT NOT NULL,
    "lang" TEXT NOT NULL,

    CONSTRAINT "Hit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Hit_day_who_idx" ON "Hit"("day", "who");
