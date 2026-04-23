# RACE CAPS

Capstone control platform for Admin and Student workflows.

Built with Next.js 14, TypeScript, Tailwind CSS, Prisma, and SQLite.

## What This Project Includes

- Student login + Admin login
- CAPSTONE flow tracking (CAPSTONE 1 -> CAPSTONE 2 -> Publication locks)
- CAPSTONE 1 submission workflow with review status
- Admin review decisions with comments
- Milestone tracking
- Explore page with curated RACE projects
- Infinite scroll + skeleton loading in Explore
- RIA chat UI workspace (`/dashboard/ria`)

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Prisma ORM
- SQLite
- Zod validation
- React Markdown (`react-markdown`, `remark-gfm`) for RIA response rendering

## Prerequisites

- Node.js 18+
- npm

## Local Setup

1. Clone and enter project:

```bash
git clone https://github.com/junioralive/race-caps.git
cd race-caps
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment:

```bash
cp .env.example .env
```

4. Ensure SQLite directory exists:

```bash
mkdir -p prisma/data
```

5. Generate Prisma client:

```bash
npm run db:generate
```

6. Apply database migrations:

```bash
npx prisma migrate deploy
```

7. Seed default data (admin, student, sample batch, curated projects):

```bash
npm run db:seed
```

8. Start development server:

```bash
npm run dev
```

App runs at: `http://localhost:3000`

## Default Login Credentials

- Admin
  - Username: `admin`
  - Password: `admin123`
- Student
  - Username: `student1`
  - Password: `student123`

Change passwords after first login.

## Build and Run

Production build:

```bash
npm run build
npm run start
```

## Useful Commands

```bash
# Start dev
npm run dev

# Build
npm run build

# Prisma generate
npm run db:generate

# Prisma migrate (development workflow)
npm run db:migrate

# Prisma push (schema sync without migration files)
npm run db:push

# Seed DB
npm run db:seed

# Open Prisma Studio
npm run db:studio
```

## Environment Variables

Main variables used:

- `DATABASE_URL` (SQLite path, e.g. `file:./prisma/data/database.sqlite`)
- `SESSION_SECRET` (required)
- `NODE_ENV` (`development` or `production`)

Optional email + crypto variables may exist in `.env.example` based on legacy modules.

## Project Structure (High Level)

```text
src/app/
  login/
  dashboard/
    explore/
    reviews/
    ria/
  api/
    auth/
    capstone1/
    admin/capstone1/
    admin/explore/
prisma/
  schema.prisma
  migrations/
  seed.ts
```

## Notes

- Current build is clean and successful with current ESLint config.
- `/api/explore/projects` is explicitly dynamic because it reads auth cookies/session.

## License

MIT
