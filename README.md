# Circle5Eco Invoice Generator

A professional invoice management and tracking system built with Next.js, PostgreSQL, and TypeScript.

## Features

- **Client Management**: Store and manage client information
- **Invoice Creation**: Create detailed invoices with line items
- **Payment Tracking**: Track invoice status (Draft, Pending, Paid, Overdue, Cancelled)
- **PDF Generation**: Generate professional PDF invoices with Circle5Eco branding
- **Search & Filtering**: Advanced search and filtering capabilities
- **Audit Trail**: Complete audit logging for compliance
- **Auto-numbering**: Sequential invoice numbers (INV-2026-00001)
- **User Authentication**: Secure login and registration

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js v5
- **PDF**: @react-pdf/renderer
- **Forms**: React Hook Form + Zod validation

## Prerequisites

- Node.js 18+
- PostgreSQL database
- npm or yarn

## Getting Started

### 1. Clone and Install

```bash
cd Circle5Invoice
npm install
```

### 2. Set Up Database

Create a PostgreSQL database:

```bash
createdb circle5invoice
```

### 3. Configure Environment Variables

Update `.env.local` with your database credentials:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/circle5invoice"
NEXTAUTH_SECRET="your-secure-random-string"
NEXTAUTH_URL="http://localhost:3000"
```

Generate a secure secret:
```bash
openssl rand -base64 32
```

### 4. Run Database Migrations

```bash
npm run db:migrate
```

This will create all necessary tables in your database.

### 5. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Commands

```bash
# Generate Prisma Client
npm run db:generate

# Create and run migrations
npm run db:migrate

# Push schema changes (dev only)
npm run db:push

# Open Prisma Studio (GUI)
npm run db:studio

# Seed database with sample data
npm run db:seed
```

## Project Structure

```
circle5invoice/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Auth pages (login, register)
│   │   ├── (dashboard)/       # Dashboard pages
│   │   ├── api/               # API routes
│   │   └── page.tsx           # Landing page
│   ├── components/            # React components
│   ├── lib/                   # Utilities and helpers
│   │   ├── auth.ts           # NextAuth configuration
│   │   ├── db/               # Database client
│   │   ├── invoice/          # Invoice logic
│   │   ├── audit/            # Audit logging
│   │   └── validators/       # Zod schemas
│   ├── types/                 # TypeScript types
│   └── config/                # App configuration
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed script
└── public/                    # Static assets
```

## Usage

### Creating Your First User

1. Navigate to http://localhost:3000
2. Click "Get Started" or go to `/register`
3. Fill out the registration form
4. Log in with your credentials

### Creating Invoices

1. Add clients from the Clients page
2. Navigate to Invoices > New Invoice
3. Select a client
4. Add line items (description, quantity, unit price)
5. Set tax rate and payment terms
6. Save as Draft or set to Pending
7. Generate PDF for download

### Invoice Number Format

Invoices are automatically numbered in the format: `INV-YYYY-#####`

Example: `INV-2026-00001`

- Sequential numbering (no gaps)
- Year-based reset
- Concurrency-safe generation

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Set up PostgreSQL database (Vercel Postgres, Supabase, or Railway)
5. Deploy

### Database Migration in Production

```bash
npx prisma migrate deploy
```

## Configuration

### Circle5Eco Branding

Edit `src/config/branding.ts` to customize:
- Company name and tagline
- Logo
- Colors
- Contact information
- Tax ID

### Tax Rates

Tax rates can be set per-invoice. Default is 0%.

## Security Features

- Password hashing with bcrypt
- JWT-based sessions
- CSRF protection
- Input validation with Zod
- SQL injection prevention (Prisma ORM)
- Audit logging for compliance

## Support

For issues or questions, please open an issue on GitHub.

## License

Proprietary - Circle5Eco

---

Built with ❤️ for Circle5Eco
