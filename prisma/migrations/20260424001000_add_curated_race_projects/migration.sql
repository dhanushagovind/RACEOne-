CREATE TABLE "curated_race_projects" (
  "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
  "domain" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "abstract" TEXT NOT NULL,
  "tags_json" TEXT,
  "keywords_json" TEXT,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" DATETIME NOT NULL
);

CREATE UNIQUE INDEX "curated_race_projects_domain_title_key" ON "curated_race_projects"("domain", "title");
CREATE INDEX "curated_race_projects_domain_idx" ON "curated_race_projects"("domain");
CREATE INDEX "curated_race_projects_is_active_idx" ON "curated_race_projects"("is_active");
