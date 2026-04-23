# RACE Redeem

A secure coupon management system for managing student batches and course coupons. Built with Next.js, TypeScript, Tailwind CSS, Prisma, and SQLite.

## Features

- **Batch Management**: Create, edit, and delete student batches
- **CSV Import**: Bulk import coupons with automatic student creation
- **Coupon Tracking**: Track coupon status (unused, distributed, used, expired)
- **Student Management**: View students and their coupons
- **Audit Logging**: Track all actions for accountability
- **Role-based Access**: Admin and Student roles with different permissions
- **Security**: Session-based auth, CSRF protection, rate limiting
- **Optional Encryption**: AES-GCM encryption for coupon codes at rest

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (local file)
- **ORM**: Prisma
- **Auth**: JWT sessions with httpOnly cookies
- **Validation**: Zod

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Installation

1. **Clone or download the project**:
   ```bash
   cd batch-coupon-manager
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and configure:
   - `DATABASE_URL`: Path to SQLite file (default: `file:./data/database.sqlite`)
   - `SESSION_SECRET`: Strong random string (generate with `openssl rand -base64 32`)
   - `ENCRYPTION_KEY`: Optional, for coupon encryption (generate with `openssl rand -base64 32`)

4. **Create data directory**:
   ```bash
   mkdir -p data
   ```

5. **Run database migrations**:
   ```bash
   npx prisma migrate dev --name init
   ```

6. **Generate Prisma client**:
   ```bash
   npx prisma generate
   ```

7. **Seed the database** (creates default admin and student users):
   ```bash
   npm run db:seed
   ```

## Running the Application

### Development Mode

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Production Build

```bash
npm run build
npm start
```

## Default Credentials

- **Username**: `admin`
- **Password**: `admin123`
- **Student Username**: `student1`
- **Student Password**: `student123`

**Important**: Change the default password after first login!

## CSV Import Format

The CSV file should have these columns:

```csv
name,course_name,coupon,expiry_date,paid_fees,balance_fees
John Doe,Mathematics,COUPON123,2024-12-31,15000,5000
Jane Smith,Physics,COUPON456,2024-12-31,12000,8000
```

**Column descriptions**:
- `name`: Student name (required)
- `course_name`: Course name (required)
- `coupon`: Coupon code (required, unique per batch)
- `expiry_date`: Expiry date in YYYY-MM-DD format (required)
- `paid_fees`: Paid fees amount (required column, numeric, defaults to 0 when blank)
- `balance_fees`: Balance fees amount (required column, numeric, defaults to 0 when blank)

**Supported date formats**:
- YYYY-MM-DD (preferred)
- DD/MM/YYYY
- MM/DD/YYYY
- DD-MM-YYYY
- YYYY/MM/DD

## Security Features

1. **Authentication**: Session-based with JWT tokens
2. **Password Hashing**: bcrypt with 12 rounds
3. **CSRF Protection**: Token-based for all mutations
4. **Rate Limiting**: Login attempts limited to 5 per 15 minutes
5. **Secure Cookies**: httpOnly, secure in production, sameSite=lax
6. **Input Validation**: Zod schemas for all API routes
7. **Audit Logging**: All actions logged with user info
8. **Optional Encryption**: AES-GCM for coupon codes at rest

## Role Permissions

### Admin
- Full access to all features
- Can delete batches
- Can undo coupon actions
- Can manage other users (future feature)

### Student
- Can view batches, students, coupons
- Can create/edit batches
- Can import CSV
- Can distribute and mark coupons as used
- **Cannot** delete batches
- **Cannot** undo used coupons

## Database Schema

### Tables

- **users**: Admin/student accounts
- **batches**: Student batches
- **students**: Students within batches
- **coupons**: Coupon codes with status tracking
- **audit_logs**: Action logging

### Enum: CouponStatus
- `UNUSED`: Not yet distributed
- `DISTRIBUTED`: Given to student
- `USED`: Student has used the coupon
- `EXPIRED`: Past expiry date

## API Routes

### Auth
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout

### Batches
- `GET /api/batches` - List batches
- `POST /api/batches` - Create batch
- `GET /api/batches/[id]` - Get batch details
- `PUT /api/batches/[id]` - Update batch
- `DELETE /api/batches/[id]` - Delete batch

### Students
- `GET /api/students` - List students
- `GET /api/students/[id]` - Get student details

### Coupons
- `GET /api/coupons` - List coupons with filters
- `POST /api/coupons/[id]/actions` - Perform action (distribute/use/undo)
- `POST /api/coupons/[id]/email` - Send coupon to student email (SMTP)
- `POST /api/coupons/bulk-actions` - Bulk actions

### Import/Export
- `POST /api/import/csv` - Import coupons from CSV
- `GET /api/export/coupons` - Export coupons to CSV

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLite database file path | `file:./data/database.sqlite` |
| `SESSION_SECRET` | JWT signing secret | Required |
| `ENCRYPT_COUPONS` | Enable coupon encryption | `false` |
| `ENCRYPTION_KEY` | AES-256 key (base64) | Optional |
| `NODE_ENV` | Environment mode | `development` |
| `RATE_LIMIT_MAX_ATTEMPTS` | Max login attempts | `5` |
| `RATE_LIMIT_WINDOW_MINUTES` | Rate limit window | `15` |
| `SMTP_HOST` | SMTP host for outbound email | Optional |
| `SMTP_PORT` | SMTP port | `587` |
| `SMTP_SECURE` | Use SMTPS (true/false) | `false` |
| `SMTP_USER` | SMTP username | Optional |
| `SMTP_PASS` | SMTP password/app password | Optional |
| `SMTP_FROM` | Sender email address | Optional |

## Troubleshooting

### Database locked error
- Ensure the `data` directory exists and is writable
- Check that no other process is using the SQLite file

### Session not persisting
- Check that `SESSION_SECRET` is set in `.env`
- Ensure cookies are not blocked by browser

### CSV import fails
- Verify CSV has correct headers: `name,course_name,coupon,expiry_date,paid_fees,balance_fees`
- Check date formats are supported
- Ensure no duplicate coupon codes in the same batch

## License

MIT License - Feel free to use and modify as needed.

## Support

For issues or questions, please check the code comments or create an issue in the repository.
