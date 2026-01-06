import { prisma } from '@/lib/db'

export async function generateInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear()

  // Use transaction to ensure atomicity and prevent race conditions
  const invoiceNumber = await prisma.$transaction(async (tx) => {
    // Get or create sequence for current year
    const sequence = await tx.invoiceSequence.upsert({
      where: { year },
      update: {
        currentNumber: { increment: 1 },
      },
      create: {
        year,
        currentNumber: 1001, // Start from 1001
        prefix: 'INV',
      },
    })

    // Format invoice number: INV-2026-00001
    const formattedNumber = `${sequence.prefix}-${year}-${String(sequence.currentNumber).padStart(5, '0')}`

    return formattedNumber
  })

  return invoiceNumber
}
