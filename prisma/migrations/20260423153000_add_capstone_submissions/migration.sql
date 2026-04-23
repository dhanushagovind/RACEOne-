-- CreateTable
CREATE TABLE "capstone_submissions" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "project_type" TEXT NOT NULL,
    "sponsor_name" TEXT,
    "sponsor_contact" TEXT,
    "sponsor_reference" TEXT,
    "title" TEXT NOT NULL,
    "abstract" TEXT NOT NULL,
    "tags_json" TEXT,
    "keywords_json" TEXT,
    "document_path" TEXT,
    "document_name" TEXT,
    "document_size" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "capstone_submissions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "capstone_submissions_user_id_key" ON "capstone_submissions"("user_id");

-- CreateIndex
CREATE INDEX "capstone_submissions_created_at_idx" ON "capstone_submissions"("created_at");
