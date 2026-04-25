ALTER TABLE "capstone_submissions" ADD COLUMN "current_phase" TEXT NOT NULL DEFAULT 'CAPSTONE_1';
ALTER TABLE "capstone_submissions" ADD COLUMN "mentor_name" TEXT;
ALTER TABLE "capstone_submissions" ADD COLUMN "mentor_phone" TEXT;
ALTER TABLE "capstone_submissions" ADD COLUMN "mentor_linkedin" TEXT;
ALTER TABLE "capstone_submissions" ADD COLUMN "mentor_team" TEXT;
ALTER TABLE "capstone_submissions" ADD COLUMN "capstone2_assets_json" TEXT;
ALTER TABLE "capstone_submissions" ADD COLUMN "capstone2_github_link" TEXT;
ALTER TABLE "capstone_submissions" ADD COLUMN "capstone2_live_link" TEXT;
ALTER TABLE "capstone_submissions" ADD COLUMN "capstone2_status" TEXT NOT NULL DEFAULT 'NOT_STARTED';
ALTER TABLE "capstone_submissions" ADD COLUMN "capstone2_comment" TEXT;
ALTER TABLE "capstone_submissions" ADD COLUMN "capstone2_submitted_at" DATETIME;
ALTER TABLE "capstone_submissions" ADD COLUMN "viva_scheduled_at" DATETIME;
ALTER TABLE "capstone_submissions" ADD COLUMN "viva_notes" TEXT;

CREATE INDEX "capstone_submissions_current_phase_idx" ON "capstone_submissions"("current_phase");
CREATE INDEX "capstone_submissions_capstone2_status_idx" ON "capstone_submissions"("capstone2_status");
