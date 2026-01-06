import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create demo user
  const passwordHash = await bcrypt.hash('password123', 10)

  const user = await prisma.user.upsert({
    where: { email: 'demo@circle5eco.com' },
    update: {},
    create: {
      email: 'demo@circle5eco.com',
      name: 'Demo User',
      passwordHash,
      role: 'USER',
    },
  })

  console.log('✅ Created demo user:', user.email)

  // Create sample clients
  const client1 = await prisma.client.create({
    data: {
      name: 'Acme Corporation',
      email: 'contact@acme.com',
      phone: '(555) 123-4567',
      address: '123 Business Ave',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105',
      country: 'USA',
      taxId: '12-3456789',
      createdById: user.id,
    },
  })

  const client2 = await prisma.client.create({
    data: {
      name: 'TechStart Inc',
      email: 'hello@techstart.io',
      phone: '(555) 987-6543',
      address: '456 Startup Lane',
      city: 'Austin',
      state: 'TX',
      zipCode: '78701',
      country: 'USA',
      createdById: user.id,
    },
  })

  console.log('✅ Created sample clients')

  // Initialize invoice sequence for current year
  const currentYear = new Date().getFullYear()
  await prisma.invoiceSequence.create({
    data: {
      year: currentYear,
      currentNumber: 1000,
      prefix: 'INV',
    },
  })

  console.log('✅ Initialized invoice sequence')

  console.log('\n🎉 Seeding completed!')
  console.log('\nDemo credentials:')
  console.log('Email: demo@circle5eco.com')
  console.log('Password: password123')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
