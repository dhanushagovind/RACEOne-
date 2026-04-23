ALTER TABLE "capstone_submissions" ADD COLUMN "review_status" TEXT NOT NULL DEFAULT 'PENDING';
ALTER TABLE "capstone_submissions" ADD COLUMN "reviewed_at" DATETIME;
ALTER TABLE "capstone_submissions" ADD COLUMN "reviewed_by_user_id" INTEGER;

CREATE INDEX "capstone_submissions_review_status_idx" ON "capstone_submissions"("review_status");

CREATE TABLE "capstone_review_comments" (
  "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
  "submission_id" INTEGER NOT NULL,
  "admin_user_id" INTEGER NOT NULL,
  "decision" TEXT NOT NULL,
  "comment" TEXT NOT NULL,
  "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "capstone_review_comments_submission_id_fkey"
    FOREIGN KEY ("submission_id") REFERENCES "capstone_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "capstone_review_comments_admin_user_id_fkey"
    FOREIGN KEY ("admin_user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "capstone_review_comments_submission_id_idx" ON "capstone_review_comments"("submission_id");
CREATE INDEX "capstone_review_comments_admin_user_id_idx" ON "capstone_review_comments"("admin_user_id");
CREATE INDEX "capstone_review_comments_created_at_idx" ON "capstone_review_comments"("created_at");
