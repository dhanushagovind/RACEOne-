-- Normalize old role naming
UPDATE "users"
SET "role" = 'STUDENT'
WHERE "role" = 'STAFF';
