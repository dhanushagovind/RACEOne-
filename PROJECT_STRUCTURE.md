# RACE Redeem - Project Structure

## Directory Structure

```
batch-coupon-manager/
├── data/                           # SQLite database storage (created at runtime)
│   └── database.sqlite            # Main database file
│
├── prisma/                         # Prisma ORM configuration
│   ├── schema.prisma              # Database schema definition
│   └── seed.ts                    # Database seed script
│
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── api/                   # API Routes
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts         # POST /api/auth/login
│   │   │   │   └── logout/route.ts        # POST /api/auth/logout
│   │   │   ├── batches/
│   │   │   │   ├── route.ts               # GET/POST /api/batches
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts           # GET/PUT/DELETE /api/batches/:id
│   │   │   ├── coupons/
│   │   │   │   ├── route.ts               # GET /api/coupons
│   │   │   │   ├── [id]/
│   │   │   │   │   └── actions/
│   │   │   │   │       └── route.ts       # POST /api/coupons/:id/actions
│   │   │   │   └── bulk-actions/
│   │   │   │       └── route.ts           # POST /api/coupons/bulk-actions
│   │   │   ├── dashboard/
│   │   │   │   └── stats/
│   │   │   │       └── route.ts           # GET /api/dashboard/stats
│   │   │   ├── export/
│   │   │   │   └── coupons/
│   │   │   │       └── route.ts           # GET /api/export/coupons
│   │   │   ├── import/
│   │   │   │   └── csv/
│   │   │   │       └── route.ts           # POST /api/import/csv
│   │   │   └── students/
│   │   │       ├── route.ts               # GET /api/students
│   │   │       └── [id]/
│   │   │           └── route.ts           # GET /api/students/:id
│   │   │
│   │   ├── dashboard/             # Dashboard Pages
│   │   │   ├── batches/
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── edit/
│   │   │   │   │   │   └── page.tsx       # Edit batch page
│   │   │   │   │   └── page.tsx           # Batch detail page
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx           # New batch page
│   │   │   │   └── page.tsx               # Batches list page
│   │   │   ├── coupons/
│   │   │   │   └── page.tsx               # All coupons page
│   │   │   ├── students/
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.tsx           # Student detail page
│   │   │   │   └── page.tsx               # Students list page
│   │   │   ├── layout.tsx                 # Dashboard layout with sidebar
│   │   │   └── page.tsx                   # Dashboard home page
│   │   │
│   │   ├── login/
│   │   │   └── page.tsx                   # Login page
│   │   │
│   │   ├── globals.css                    # Global styles
│   │   ├── layout.tsx                     # Root layout
│   │   └── page.tsx                       # Root redirect page
│   │
│   ├── components/                # React Components
│   │   └── ui/
│   │       ├── Badge.tsx                  # Status badge component
│   │       ├── Button.tsx                 # Button component
│   │       ├── Card.tsx                   # Card component
│   │       ├── DataTable.tsx              # Data table component
│   │       ├── Input.tsx                  # Input component
│   │       ├── Modal.tsx                  # Modal/Dialog component
│   │       ├── Pagination.tsx             # Pagination component
│   │       ├── SearchInput.tsx            # Search input component
│   │       ├── StatsCard.tsx              # Statistics card component
│   │       ├── Tabs.tsx                   # Tabs component
│   │       └── Toast.tsx                  # Toast notification component
│   │
│   ├── lib/                       # Utility Libraries
│   │   ├── audit.ts                       # Audit logging
│   │   ├── auth.ts                        # Authentication utilities
│   │   ├── csv-parser.ts                  # CSV parsing utilities
│   │   ├── db.ts                          # Prisma client
│   │   ├── encryption.ts                  # Coupon encryption
│   │   ├── rate-limit.ts                  # Rate limiting
│   │   └── utils.ts                       # General utilities
│   │
│   ├── types/                     # TypeScript Types
│   │   └── index.ts                       # Type definitions
│   │
│   └── middleware.ts              # Next.js middleware (auth)
│
├── .env.example                   # Environment variables template
├── .gitignore                     # Git ignore rules
├── next.config.js                 # Next.js configuration
├── package.json                   # NPM dependencies
├── postcss.config.js              # PostCSS configuration
├── README.md                      # Project documentation
├── setup.sh                       # Setup script
├── tailwind.config.ts             # Tailwind CSS configuration
└── tsconfig.json                  # TypeScript configuration
```

## Key Files Description

### Configuration Files

- **next.config.js**: Next.js configuration with API route headers
- **tailwind.config.ts**: Tailwind CSS theme configuration (orange/white/gray)
- **tsconfig.json**: TypeScript compiler configuration
- **postcss.config.js**: PostCSS plugins configuration

### Database

- **prisma/schema.prisma**: Database schema with 5 tables:
  - `users`: Authentication and roles
  - `batches`: Student batches
  - `students`: Students within batches
  - `coupons`: Coupon codes with status tracking
  - `audit_logs`: Action logging

### API Routes

All API routes follow RESTful conventions:

| Route | Method | Description | Auth Required |
|-------|--------|-------------|---------------|
| /api/auth/login | POST | User login | No |
| /api/auth/logout | POST | User logout | Yes |
| /api/batches | GET | List batches | Yes |
| /api/batches | POST | Create batch | Yes |
| /api/batches/:id | GET | Get batch | Yes |
| /api/batches/:id | PUT | Update batch | Yes |
| /api/batches/:id | DELETE | Delete batch | Admin only |
| /api/students | GET | List students | Yes |
| /api/students/:id | GET | Get student | Yes |
| /api/coupons | GET | List coupons | Yes |
| /api/coupons/:id/actions | POST | Coupon actions | Yes |
| /api/coupons/bulk-actions | POST | Bulk actions | Yes |
| /api/import/csv | POST | Import CSV | Yes |
| /api/export/coupons | GET | Export CSV | Yes |
| /api/dashboard/stats | GET | Dashboard stats | Yes |

### Components

All components are in `/src/components/ui/`:

- **Button**: Primary, secondary, danger, ghost variants
- **Input**: Form input with label, error, helper text
- **Card**: Container with header, content, footer
- **Badge**: Status badges (unused, distributed, used, expired)
- **Modal**: Dialog with confirm modal variant
- **Toast**: Notification system with success/error/warning/info
- **DataTable**: Sortable, selectable table with pagination
- **Pagination**: Page navigation
- **SearchInput**: Search with clear button
- **StatsCard**: Dashboard statistics display
- **Tabs**: Tab navigation

### Security Features

1. **Authentication** (`lib/auth.ts`):
   - JWT session tokens
   - bcrypt password hashing
   - httpOnly cookies
   - CSRF protection

2. **Rate Limiting** (`lib/rate-limit.ts`):
   - In-memory store for login attempts
   - Configurable window and max attempts

3. **Encryption** (`lib/encryption.ts`):
   - Optional AES-GCM for coupon codes
   - Configurable via environment variable

4. **Audit Logging** (`lib/audit.ts`):
   - All actions logged
   - Sensitive data redacted
   - User attribution

### Middleware

**middleware.ts**: Handles authentication for all routes:
- Allows public routes: /login, /api/auth/login
- Redirects unauthenticated users to login
- Adds user info to API request headers

## Data Flow

1. **User Login**:
   - POST /api/auth/login
   - Verify credentials with bcrypt
   - Create JWT session
   - Set httpOnly cookie
   - Log to audit

2. **CSV Import**:
   - Upload CSV file
   - Parse and validate rows
   - Create students if not exist
   - Create coupons (encrypted if enabled)
   - Deduplicate by coupon code
   - Log import results

3. **Coupon Actions**:
   - Distribute: UNUSED → DISTRIBUTED
   - Use: DISTRIBUTED → USED
   - Undo: Admin only, reverses action
   - All actions logged

## Environment Variables

```env
# Required
DATABASE_URL="file:./data/database.sqlite"
SESSION_SECRET="your-secret-key"

# Optional
ENCRYPT_COUPONS="false"
ENCRYPTION_KEY=""
NODE_ENV="development"
RATE_LIMIT_MAX_ATTEMPTS="5"
RATE_LIMIT_WINDOW_MINUTES="15"
```

## Scripts

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "db:migrate": "prisma migrate dev",
  "db:push": "prisma db push",
  "db:studio": "prisma studio",
  "db:seed": "tsx prisma/seed.ts"
}
```
