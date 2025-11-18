-- AlterTable User: Add avatar and role
ALTER TABLE "User" ADD COLUMN "avatar" TEXT;
ALTER TABLE "User" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'USER';

-- CreateEnum UserRole
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN', 'SUPER_ADMIN');

-- AlterTable User: Change role to enum
ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" TYPE "UserRole" USING "role"::"UserRole";
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'USER';

-- AlterTable Form: Add new fields
ALTER TABLE "Form" ADD COLUMN "categoryId" TEXT;
ALTER TABLE "Form" ADD COLUMN "templateId" TEXT;
ALTER TABLE "Form" ADD COLUMN "tags" TEXT[];
ALTER TABLE "Form" ADD COLUMN "viewCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Form" ADD COLUMN "submitCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Form" ADD COLUMN "publishedAt" TIMESTAMP(3);
ALTER TABLE "Form" ADD COLUMN "archivedAt" TIMESTAMP(3);

-- AlterTable Response: Add new fields
ALTER TABLE "Response" ADD COLUMN "isStarred" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Response" ADD COLUMN "isFlagged" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Response" ADD COLUMN "score" INTEGER;

-- CreateTable FormCategory
CREATE TABLE "FormCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT,
    "color" TEXT,
    "parentId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FormCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable FormTemplate
CREATE TABLE "FormTemplate" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "configJson" JSONB NOT NULL,
    "previewUrl" TEXT,
    "thumbnail" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "useCount" INTEGER NOT NULL DEFAULT 0,
    "tags" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FormTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable FormVersion
CREATE TABLE "FormVersion" (
    "id" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "versionNum" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "configJson" JSONB NOT NULL,
    "changeLog" TEXT,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FormVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable FormShare
CREATE TABLE "FormShare" (
    "id" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'VIEWER',
    "invitedBy" TEXT,
    "acceptedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FormShare_pkey" PRIMARY KEY ("id")
);

-- CreateEnum FormShareRole
CREATE TYPE "FormShareRole" AS ENUM ('VIEWER', 'EDITOR', 'ADMIN');

-- AlterTable FormShare: Change role to enum
ALTER TABLE "FormShare" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "FormShare" ALTER COLUMN "role" TYPE "FormShareRole" USING "role"::"FormShareRole";
ALTER TABLE "FormShare" ALTER COLUMN "role" SET DEFAULT 'VIEWER';

-- CreateTable FormSettings
CREATE TABLE "FormSettings" (
    "id" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "allowMultipleSubmit" BOOLEAN NOT NULL DEFAULT false,
    "requireAuth" BOOLEAN NOT NULL DEFAULT false,
    "maxSubmissions" INTEGER,
    "submissionDeadline" TIMESTAMP(3),
    "showProgressBar" BOOLEAN NOT NULL DEFAULT false,
    "shuffleQuestions" BOOLEAN NOT NULL DEFAULT false,
    "showResultsToUser" BOOLEAN NOT NULL DEFAULT false,
    "notifyOnSubmit" BOOLEAN NOT NULL DEFAULT false,
    "notificationEmails" TEXT[],
    "customThankYouMessage" TEXT,
    "redirectUrl" TEXT,
    "webhookUrl" TEXT,
    "customCss" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FormSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable ResponseNote
CREATE TABLE "ResponseNote" (
    "id" TEXT NOT NULL,
    "responseId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "isInternal" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResponseNote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FormCategory_slug_key" ON "FormCategory"("slug");
CREATE INDEX "FormCategory_parentId_idx" ON "FormCategory"("parentId");
CREATE INDEX "FormCategory_slug_idx" ON "FormCategory"("slug");

CREATE INDEX "FormTemplate_creatorId_idx" ON "FormTemplate"("creatorId");
CREATE INDEX "FormTemplate_category_idx" ON "FormTemplate"("category");
CREATE INDEX "FormTemplate_isPublic_idx" ON "FormTemplate"("isPublic");
CREATE INDEX "FormTemplate_isFeatured_idx" ON "FormTemplate"("isFeatured");

CREATE UNIQUE INDEX "FormVersion_formId_versionNum_key" ON "FormVersion"("formId", "versionNum");
CREATE INDEX "FormVersion_formId_idx" ON "FormVersion"("formId");
CREATE INDEX "FormVersion_createdAt_idx" ON "FormVersion"("createdAt");

CREATE UNIQUE INDEX "FormShare_formId_userId_key" ON "FormShare"("formId", "userId");
CREATE INDEX "FormShare_formId_idx" ON "FormShare"("formId");
CREATE INDEX "FormShare_userId_idx" ON "FormShare"("userId");

CREATE UNIQUE INDEX "FormSettings_formId_key" ON "FormSettings"("formId");
CREATE INDEX "FormSettings_formId_idx" ON "FormSettings"("formId");

CREATE INDEX "ResponseNote_responseId_idx" ON "ResponseNote"("responseId");
CREATE INDEX "ResponseNote_userId_idx" ON "ResponseNote"("userId");
CREATE INDEX "ResponseNote_createdAt_idx" ON "ResponseNote"("createdAt");

-- AddForeignKey
ALTER TABLE "Form" ADD CONSTRAINT "Form_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "FormCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Form" ADD CONSTRAINT "Form_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "FormTemplate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add indexes on Form
CREATE INDEX "Form_categoryId_idx" ON "Form"("categoryId");
CREATE INDEX "Form_status_idx" ON "Form"("status");
CREATE INDEX "Form_createdAt_idx" ON "Form"("createdAt");

-- Add indexes on Response
CREATE INDEX "Response_isStarred_idx" ON "Response"("isStarred");
CREATE INDEX "Response_isFlagged_idx" ON "Response"("isFlagged");

-- AddForeignKey
ALTER TABLE "FormCategory" ADD CONSTRAINT "FormCategory_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "FormCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "FormTemplate" ADD CONSTRAINT "FormTemplate_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FormVersion" ADD CONSTRAINT "FormVersion_formId_fkey" FOREIGN KEY ("formId") REFERENCES "Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FormShare" ADD CONSTRAINT "FormShare_formId_fkey" FOREIGN KEY ("formId") REFERENCES "Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FormShare" ADD CONSTRAINT "FormShare_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FormSettings" ADD CONSTRAINT "FormSettings_formId_fkey" FOREIGN KEY ("formId") REFERENCES "Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ResponseNote" ADD CONSTRAINT "ResponseNote_responseId_fkey" FOREIGN KEY ("responseId") REFERENCES "Response"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ResponseNote" ADD CONSTRAINT "ResponseNote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
