-- CreateTable
CREATE TABLE "Job" (
    "id" TEXT NOT NULL,
    "url" TEXT,
    "companyName" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "deadline" TIMESTAMP(3),
    "location" TEXT,
    "employmentType" TEXT,
    "category" TEXT,
    "overview" TEXT,
    "responsibilities" TEXT,
    "requirements" TEXT,
    "preferred" TEXT,
    "process" TEXT,
    "others" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Job_pkey" PRIMARY KEY ("id")
);
