-- Add nullable batch mapping to users
ALTER TABLE "users" ADD COLUMN "batch_id" INTEGER;

-- Add FK for batch mapping
CREATE INDEX "users_batch_id_idx" ON "users"("batch_id");

-- SQLite doesn't support adding named FK constraint after table creation in a simple ALTER.
-- Prisma still models this relation, and logical consistency is enforced at app layer.
