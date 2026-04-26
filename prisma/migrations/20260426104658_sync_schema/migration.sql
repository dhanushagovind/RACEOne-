/*
  Warnings:

  - You are about to drop the `capstone_review_comments` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `capstone_submissions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `coupons` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `students` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropIndex
DROP INDEX "capstone_review_comments_created_at_idx";

-- DropIndex
DROP INDEX "capstone_review_comments_admin_user_id_idx";

-- DropIndex
DROP INDEX "capstone_review_comments_submission_id_idx";

-- DropIndex
DROP INDEX "capstone_submissions_capstone2_status_idx";

-- DropIndex
DROP INDEX "capstone_submissions_current_phase_idx";

-- DropIndex
DROP INDEX "capstone_submissions_review_status_idx";

-- DropIndex
DROP INDEX "capstone_submissions_created_at_idx";

-- DropIndex
DROP INDEX "capstone_submissions_user_id_key";

-- DropIndex
DROP INDEX "coupons_batch_id_coupon_code_key";

-- DropIndex
DROP INDEX "coupons_expiry_date_idx";

-- DropIndex
DROP INDEX "coupons_status_idx";

-- DropIndex
DROP INDEX "coupons_student_id_idx";

-- DropIndex
DROP INDEX "coupons_batch_id_idx";

-- DropIndex
DROP INDEX "students_batch_id_name_key";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "capstone_review_comments";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "capstone_submissions";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "coupons";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "students";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "project_submissions" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "capstone_level" INTEGER NOT NULL DEFAULT 1,
    "current_phase" TEXT NOT NULL DEFAULT 'PROPOSAL',
    "project_type" TEXT NOT NULL,
    "race_project_domain" TEXT,
    "title" TEXT NOT NULL,
    "abstract" TEXT NOT NULL,
    "tags_json" TEXT,
    "keywords_json" TEXT,
    "sponsor_name" TEXT,
    "sponsor_contact" TEXT,
    "sponsor_reference" TEXT,
    "document_path" TEXT,
    "document_name" TEXT,
    "document_size" INTEGER,
    "proposal_assets_json" TEXT,
    "review_status" TEXT NOT NULL DEFAULT 'PENDING',
    "reviewed_at" DATETIME,
    "reviewed_by_user_id" INTEGER,
    "mentor_name" TEXT,
    "mentor_phone" TEXT,
    "mentor_linkedin" TEXT,
    "mentor_team" TEXT,
    "report_assets_json" TEXT,
    "report_github_link" TEXT,
    "report_live_link" TEXT,
    "report_status" TEXT NOT NULL DEFAULT 'NOT_STARTED',
    "report_comment" TEXT,
    "report_submitted_at" DATETIME,
    "viva_scheduled_at" DATETIME,
    "viva_notes" TEXT,
    "final_assets_json" TEXT,
    "final_github_link" TEXT,
    "final_live_link" TEXT,
    "final_status" TEXT NOT NULL DEFAULT 'NOT_STARTED',
    "final_comment" TEXT,
    "final_submitted_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "project_submissions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "project_submissions_reviewed_by_user_id_fkey" FOREIGN KEY ("reviewed_by_user_id") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "project_review_comments" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "project_id" INTEGER NOT NULL,
    "admin_user_id" INTEGER NOT NULL,
    "decision" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "project_review_comments_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project_submissions" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "project_review_comments_admin_user_id_fkey" FOREIGN KEY ("admin_user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "publications" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "project_id" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "paper_title" TEXT,
    "paper_abstract" TEXT,
    "conference_name" TEXT,
    "paper_link" TEXT,
    "assets_json" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "publications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "publications_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project_submissions" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_users" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'STUDENT',
    "batch_id" INTEGER,
    "name" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "users_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_users" ("batch_id", "created_at", "id", "password_hash", "role", "username") SELECT "batch_id", "created_at", "id", "password_hash", "role", "username" FROM "users";
DROP TABLE "users";
ALTER TABLE "new_users" RENAME TO "users";
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
CREATE INDEX "users_batch_id_idx" ON "users"("batch_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "project_submissions_created_at_idx" ON "project_submissions"("created_at");

-- CreateIndex
CREATE INDEX "project_submissions_review_status_idx" ON "project_submissions"("review_status");

-- CreateIndex
CREATE UNIQUE INDEX "project_submissions_user_id_capstone_level_key" ON "project_submissions"("user_id", "capstone_level");

-- CreateIndex
CREATE INDEX "project_review_comments_project_id_idx" ON "project_review_comments"("project_id");

-- CreateIndex
CREATE INDEX "project_review_comments_admin_user_id_idx" ON "project_review_comments"("admin_user_id");

-- CreateIndex
CREATE INDEX "project_review_comments_created_at_idx" ON "project_review_comments"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "publications_user_id_key" ON "publications"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "publications_project_id_key" ON "publications"("project_id");
