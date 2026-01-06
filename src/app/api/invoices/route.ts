import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { invoiceSchema } from "@/lib/validators/invoice"
import { generateInvoiceNumber } from "@/lib/invoice/generator"
import { calculateInvoiceTotals, calculateLineItemAmount } from "@/lib/invoice/calculator"
import { logAudit, getClientIp, getUserAgent } from "@/lib/audit/logger"

// GET /api/invoices - List all invoices
export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const clientId = searchParams.get("clientId")
    const search = searchParams.get("search")

    const invoices = await prisma.invoice.findMany({
      where: {
        createdById: session.user.id,
        ...(status && { status: status as any }),
        ...(clientId && { clientId }),
        ...(search && {
          OR: [
            { invoiceNumber: { contains: search, mode: "insensitive" } },
            { client: { name: { contains: search, mode: "insensitive" } } },
          ],
        }),
      },
      include: {
        client: true,
        lineItems: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(invoices)
  } catch (error) {
    console.error("Error fetching invoices:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/invoices - Create new invoice
export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validated = invoiceSchema.safeParse(body)

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0].message },
        { status: 400 }
      )
    }

    const { clientId, issueDate, dueDate, lineItems, taxRate, paymentTerms, notes, status } = validated.data

    // Generate invoice number
    const invoiceNumber = await generateInvoiceNumber()

    // Calculate totals
    const totals = calculateInvoiceTotals(lineItems, taxRate)

    // Create invoice with line items in a transaction
    const invoice = await prisma.$transaction(async (tx) => {
      const newInvoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          clientId,
          issueDate,
          dueDate,
          status: status || "DRAFT",
          subtotal: totals.subtotal,
          taxRate,
          taxAmount: totals.taxAmount,
          total: totals.total,
          paymentTerms: paymentTerms || null,
          notes: notes || null,
          createdById: session.user.id,
          lineItems: {
            create: lineItems.map((item, index) => ({
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              amount: calculateLineItemAmount(item.quantity, item.unitPrice),
              order: index,
            })),
          },
        },
        include: {
          client: true,
          lineItems: {
            orderBy: { order: "asc" },
          },
        },
      })

      return newInvoice
    })

    // Log audit trail
    await logAudit({
      entity: "Invoice",
      entityId: invoice.id,
      action: "CREATE",
      userId: session.user.id,
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      invoiceId: invoice.id,
      changes: { created: validated.data },
    })

    return NextResponse.json(invoice, { status: 201 })
  } catch (error) {
    console.error("Error creating invoice:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
