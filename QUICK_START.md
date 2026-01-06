# Circle5Eco Invoice Generator - Quick Start

Get your invoice generator running in 5 minutes!

## ⚡ Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or cloud)

## 🚀 Installation Steps

### 1. Install Dependencies
```bash
cd Circle5Invoice
npm install
```

### 2. Set Up Database

**Option A: Local PostgreSQL (macOS)**
```bash
# Install PostgreSQL
brew install postgresql@15
brew services start postgresql@15

# Create database
createdb circle5invoice
```

**Option B: Cloud Database (Recommended)**
Use one of these free options:
- [Supabase](https://supabase.com) - Free PostgreSQL
- [Railway](https://railway.app) - Free PostgreSQL
- [Neon](https://neon.tech) - Free PostgreSQL

### 3. Configure Environment

Edit `.env.local` and update the `DATABASE_URL`:

```env
# Local database
DATABASE_URL="postgresql://localhost:5432/circle5invoice"

# OR Cloud database (use your connection string)
DATABASE_URL="postgresql://user:pass@host.region.provider.com:5432/dbname"
```

Generate a secure secret:
```bash
openssl rand -base64 32
```

Update `NEXTAUTH_SECRET` in `.env.local` with the generated value.

### 4. Initialize Database
```bash
# Run migrations (creates all tables)
npm run db:migrate

# Seed with demo data (optional)
npm run db:seed
```

### 5. Start Application
```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

## 🎯 First Steps

### Create Your Account
1. Go to http://localhost:3000
2. Click "Get Started" or navigate to `/register`
3. Fill out the registration form
4. Log in with your credentials

**OR use the demo account** (if you ran the seed):
- Email: `demo@circle5eco.com`
- Password: `password123`

### Create Your First Client
1. Click "Clients" in the navigation
2. Click "+ New Client"
3. Fill in client information
4. Click "Create Client"

### Create Your First Invoice
1. Click "Invoices" in the navigation
2. Click "+ New Invoice"
3. Select a client
4. Add line items (products/services)
5. Set tax rate if needed
6. Click "Create Invoice"

### Generate PDF
1. Open any invoice
2. Click "Download PDF"
3. PDF is saved to your downloads folder

## 📋 Available Commands

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Database
npm run db:migrate   # Run database migrations
npm run db:generate  # Generate Prisma client
npm run db:studio    # Open database GUI
npm run db:seed      # Seed demo data

# Code Quality
npm run lint         # Run ESLint
```

## 🗂️ Project Structure

```
Circle5Invoice/
├── src/
│   ├── app/              # Next.js pages
│   │   ├── (auth)/       # Login, Register
│   │   ├── (dashboard)/  # Dashboard, Invoices, Clients
│   │   └── api/          # API endpoints
│   ├── components/       # React components
│   └── lib/              # Utilities, validators, etc.
├── prisma/
│   └── schema.prisma     # Database schema
└── .env.local            # Your configuration
```

## 🎨 Customization

### Update Company Information
Edit `src/config/branding.ts`:
```typescript
export const BRANDING = {
  companyName: 'Your Company',
  contact: {
    email: 'your@email.com',
    phone: 'your-phone',
    // ... more fields
  },
  // ... rest of config
}
```

### Change Colors
Edit `src/config/branding.ts`:
```typescript
colors: {
  primary: '#10B981',    // Change to your color
  secondary: '#059669',
}
```

## 🐛 Troubleshooting

### Can't connect to database?
```bash
# Check if PostgreSQL is running
brew services list

# Verify DATABASE_URL in .env.local
cat .env.local
```

### Prisma errors?
```bash
# Regenerate Prisma client
npm run db:generate

# Restart dev server
```

### Port 3000 already in use?
```bash
# Kill the process
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 npm run dev
```

### Migration failed?
```bash
# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Run migrations again
npm run db:migrate
```

## 📚 Documentation

- **Full Setup Guide**: [SETUP.md](SETUP.md)
- **Project Summary**: [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)
- **README**: [README.md](README.md)

## ✅ Feature Checklist

Once running, you can:
- ✅ Create and manage clients
- ✅ Generate invoices with line items
- ✅ Calculate taxes automatically
- ✅ Track invoice status
- ✅ Download professional PDFs
- ✅ Search and filter invoices
- ✅ View dashboard with metrics
- ✅ Audit trail for compliance

## 🚀 Deploy to Production

See [SETUP.md](SETUP.md) for deployment guides:
- Vercel (Recommended)
- Railway
- Custom server

## 🆘 Need Help?

1. Check troubleshooting section above
2. Review [SETUP.md](SETUP.md) for detailed instructions
3. Check application logs in terminal
4. Verify all environment variables are set

---

**That's it! You're ready to start invoicing.** 🎉

Start by creating a client, then generate your first invoice!
