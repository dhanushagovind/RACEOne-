# RACEOne

**Capstone control platform for Admin and Student workflows**

---

## ✨ Overview

RACEOne is a full‑stack web application that streamlines capstone project management for both administrators and students. It provides a clear workflow:

1. **Capstone 1** – Proposal submission and admin review.
2. **Capstone 2** – Final report & presentation upload.
3. **Publication** – Locking and final viva scheduling.

The platform includes a rich dashboard, an explore page for curated RACE projects, and an integrated AI‑assisted chat workspace.

---

## 🛠 Tech Stack

- **Framework:** Next.js 14 (App Router) – React 18 + Server‑Side Rendering.
- **Language:** TypeScript.
- **Styling:** Tailwind CSS.
- **Database:** Prisma ORM with SQLite (easy local dev, can switch to Postgres for production).
- **Validation:** Zod schemas.
- **AI UI:** React‑Markdown (`react-markdown`, `remark-gfm`) for rendering Claude‑generated responses in the RIA workspace.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** (comes with Node)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/junioralive/race-caps.git
cd race-caps

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
```

### Database Setup

```bash
# Ensure the SQLite data folder exists
mkdir -p prisma/data

# Generate Prisma client
npm run db:generate

# Run migrations (creates the SQLite DB)
npx prisma migrate deploy

# Seed initial data (admin, a sample student, a batch, curated projects)
npm run db:seed
```

### Development

```bash
npm run dev   # Starts the dev server at http://localhost:3000
```

### Production Build & Run

```bash
npm run build   # Compile the app
npm run start   # Run the compiled server
```

---

## 🔐 Default Credentials

| Role    | Username | Password   |
|---------|----------|------------|
| Admin   | `admin`  | `admin123` |
| Student | `student1`| `student123` |

> **Security note:** Change these passwords after the first login.

---

## 📋 Useful npm Scripts

```bash
# Development server
npm run dev

# Production build & start
npm run build && npm run start

# Prisma – generate client
npm run db:generate

# Prisma – apply migrations (dev workflow)
npm run db:migrate

# Prisma – push schema without migration files
npm run db:push

# Seed the database
npm run db:seed

# Open Prisma Studio (visual DB UI)
npm run db:studio
```

---

## ⚙️ Environment Variables

| Variable        | Description                                            | Example                                 |
|-----------------|--------------------------------------------------------|-----------------------------------------|
| `DATABASE_URL` | SQLite connection string (or Postgres URL for prod)     | `file:./prisma/data/database.sqlite`   |
| `SESSION_SECRET`| Secret for signed cookies – **must be set**            | `super‑secret‑value`                     |
| `NODE_ENV`     | Runtime mode (`development` | `production`)               | `development`                           |

Optional variables for email/crypto integrations are listed in `.env.example`.

---

## 📁 Project Structure (High‑Level)

```
src/
  app/
    login/               # Auth pages
    dashboard/
      explore/          # Curated RACE projects page
      reviews/          # Admin review UI
      ria/             # AI chat workspace
    api/
      auth/            # Auth routes
      capstone1/       # Student capstone endpoints
      admin/           # Admin‑specific endpoints
prisma/
  schema.prisma        # Database schema
  migrations/          # Prisma migrations
  seed.ts              # Seed script
public/                # Static assets
next.config.js          # Next.js configuration
```

---

## 🧪 Testing & Linting

The project uses ESLint with the Next.js preset. Run:

```bash
npm run lint   # Lint the codebase
npm run test   # (Add your test script here if applicable)
```

---

## 🤝 Contributing

Contributions are welcome! Feel free to:

- Open issues for bugs or feature ideas.
- Submit pull requests with clear descriptions and tests.
- Follow the existing code style and run `npm run lint` before submitting.

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for details.

---

---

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
