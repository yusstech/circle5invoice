# Circle5Eco Invoice Generator - Setup Guide

Complete guide to set up and run your invoice generator locally and deploy to production.

## Prerequisites

- **Node.js** 18+ installed
- **PostgreSQL** database (local or cloud)
- **npm** or **yarn** package manager

## Local Development Setup

### Step 1: Install Dependencies

```bash
cd Circle5Invoice
npm install
```

### Step 2: Set Up PostgreSQL Database

#### Option A: Local PostgreSQL

Install PostgreSQL locally and create a database:

```bash
# macOS with Homebrew
brew install postgresql@15
brew services start postgresql@15

# Create database
createdb circle5invoice

# Create user (optional)
psql postgres
CREATE USER circle5user WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE circle5invoice TO circle5user;
\q
```

#### Option B: Cloud PostgreSQL (Recommended for Production)

Popular options:
- **Supabase** (Free tier available): https://supabase.com
- **Railway** (Free tier available): https://railway.app
- **Neon** (Free tier available): https://neon.tech
- **AWS RDS** (Paid): https://aws.amazon.com/rds/

### Step 3: Configure Environment Variables

Update [.env.local](.env.local) with your database credentials:

```env
# Database - Replace with your actual credentials
DATABASE_URL="postgresql://username:password@localhost:5432/circle5invoice"

# For cloud databases, use the connection string provided:
# DATABASE_URL="postgresql://user:pass@host.region.provider.com:5432/dbname"

# Authentication
NEXTAUTH_SECRET="your-secure-random-string-here"
NEXTAUTH_URL="http://localhost:3000"

# App Configuration
NEXT_PUBLIC_APP_NAME="Circle5Eco Invoice Generator"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Generate a secure NEXTAUTH_SECRET:**

```bash
openssl rand -base64 32
```

### Step 4: Run Database Migrations

This creates all necessary tables in your database:

```bash
npm run db:migrate
```

When prompted for a migration name, enter: `init`

### Step 5: Generate Prisma Client

```bash
npm run db:generate
```

### Step 6: Start Development Server

```bash
npm run dev
```

Your application will be running at **http://localhost:3000**

### Step 7: Create Your First User

1. Navigate to http://localhost:3000
2. Click "Get Started" or go to `/register`
3. Fill out the registration form
4. Log in with your credentials

## Prisma Studio (Database GUI)

To view and edit your database visually:

```bash
npm run db:studio
```

This opens Prisma Studio at http://localhost:5555

## Database Commands Reference

```bash
# Generate Prisma Client (after schema changes)
npm run db:generate

# Create a new migration
npm run db:migrate

# Push schema changes without migration (development only)
npm run db:push

# Open Prisma Studio
npm run db:studio

# Seed database with sample data (if seed script exists)
npm run db:seed
```

## Production Deployment

### Option 1: Deploy to Vercel (Recommended)

1. **Push code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/circle5invoice.git
   git push -u origin main
   ```

2. **Set up Production Database**
   - Create a PostgreSQL database (Supabase, Railway, Neon, etc.)
   - Note your connection string

3. **Deploy to Vercel**
   - Go to https://vercel.com
   - Import your GitHub repository
   - Add environment variables:
     ```
     DATABASE_URL=your-production-db-url
     NEXTAUTH_SECRET=your-production-secret
     NEXTAUTH_URL=https://yourdomain.vercel.app
     ```
   - Deploy

4. **Run Production Migrations**
   ```bash
   # Install Vercel CLI
   npm i -g vercel

   # Run migration
   npx prisma migrate deploy
   ```

### Option 2: Deploy to Railway

1. **Push code to GitHub**

2. **Deploy on Railway**
   - Go to https://railway.app
   - Create new project
   - Add PostgreSQL database (automatically provisions)
   - Deploy from GitHub
   - Railway automatically detects Next.js

3. **Add environment variables** in Railway dashboard:
   ```
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   NEXTAUTH_SECRET=your-secret
   NEXTAUTH_URL=https://your-app.railway.app
   ```

4. **Run migrations**
   ```bash
   railway run npx prisma migrate deploy
   ```

### Option 3: Deploy to Custom Server

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Set environment variables** on your server

3. **Run migrations**
   ```bash
   npx prisma migrate deploy
   ```

4. **Start the server**
   ```bash
   npm start
   ```

## Environment Variables Explained

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` |
| `NEXTAUTH_SECRET` | Random string for session encryption | Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Your application URL | `http://localhost:3000` or `https://yourdomain.com` |
| `NEXT_PUBLIC_APP_NAME` | Application name | `Circle5Eco Invoice Generator` |
| `NEXT_PUBLIC_APP_URL` | Public facing URL | Same as `NEXTAUTH_URL` |

## Troubleshooting

### Database Connection Issues

**Error: Can't reach database server**
- Check if PostgreSQL is running: `brew services list` (macOS)
- Verify DATABASE_URL is correct
- Check firewall settings for cloud databases

**Error: Authentication failed**
- Verify username and password in DATABASE_URL
- Check user has necessary permissions

### Migration Issues

**Error: Migration failed**
- Drop database and recreate: `dropdb circle5invoice && createdb circle5invoice`
- Run migrations again: `npm run db:migrate`

**Error: Prisma Client not generated**
- Run: `npm run db:generate`
- Restart your dev server

### Build Issues

**Error: Module not found**
- Delete `node_modules` and `.next`: `rm -rf node_modules .next`
- Reinstall: `npm install`
- Rebuild: `npm run build`

## Customization

### Update Company Branding

Edit [src/config/branding.ts](src/config/branding.ts):

```typescript
export const BRANDING = {
  companyName: 'Your Company Name',
  tagline: 'Your Tagline',
  colors: {
    primary: '#10B981', // Your primary color
    secondary: '#059669',
  },
  contact: {
    email: 'your@email.com',
    phone: 'your-phone',
    address: 'your-address',
    // ... more fields
  },
  taxId: 'your-tax-id',
}
```

### Change Tax Defaults

Edit [src/components/InvoiceForm.tsx](src/components/InvoiceForm.tsx):

```typescript
taxRate: defaultValues?.taxRate || 8.5, // Change default tax rate
```

### Modify Invoice Number Format

Edit [src/lib/invoice/generator.ts](src/lib/invoice/generator.ts) to change the prefix or format.

## Backup and Maintenance

### Database Backups

**Local PostgreSQL:**
```bash
pg_dump circle5invoice > backup.sql
```

**Restore:**
```bash
psql circle5invoice < backup.sql
```

**Cloud databases** usually have automatic backups. Check your provider's documentation.

### Regular Maintenance

1. **Monitor database size** - PostgreSQL performance degrades with large datasets
2. **Review audit logs** - Check for unusual activity
3. **Update dependencies** regularly: `npm update`
4. **Backup database** before major updates

## Security Best Practices

1. ✅ Never commit `.env.local` to version control (already in `.gitignore`)
2. ✅ Use strong, unique passwords for database users
3. ✅ Enable SSL for production database connections
4. ✅ Rotate `NEXTAUTH_SECRET` periodically
5. ✅ Keep dependencies updated: `npm audit fix`
6. ✅ Use environment-specific URLs (localhost vs production domain)

## Support

For issues or questions:
- Check the main [README.md](README.md)
- Review troubleshooting section above
- Check application logs
- Verify environment variables are set correctly

---

**You're all set!** Your Circle5Eco Invoice Generator is ready to use. 🎉
