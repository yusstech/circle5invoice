import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { invoiceSchema } from "@/lib/validators/invoice"
import { calculateInvoiceTotals, calculateLineItemAmount } from "@/lib/invoice/calculator"
import { logAudit, getClientIp, getUserAgent } from "@/lib/audit/logger"

// GET /api/invoices/[id] - Get single invoice
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const invoice = await prisma.invoice.findUnique({
      where: {
        id: params.id,
        createdById: session.user.id,
      },
      include: {
        client: true,
        lineItems: {
          orderBy: { order: "asc" },
        },
      },
    })

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
    }

    return NextResponse.json(invoice)
  } catch (error) {
    console.error("Error fetching invoice:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT /api/invoices/[id] - Update invoice
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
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

    // Calculate totals
    const totals = calculateInvoiceTotals(lineItems, taxRate)

    // Update invoice and line items in a transaction
    const invoice = await prisma.$transaction(async (tx) => {
      // Delete existing line items
      await tx.lineItem.deleteMany({
        where: { invoiceId: params.id },
      })

      // Update invoice with new line items
      const updatedInvoice = await tx.invoice.update({
        where: {
          id: params.id,
          createdById: session.user.id,
        },
        data: {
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

      return updatedInvoice
    })

    // Log audit trail
    await logAudit({
      entity: "Invoice",
      entityId: invoice.id,
      action: "UPDATE",
      userId: session.user.id,
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      invoiceId: invoice.id,
      changes: { updated: validated.data },
    })

    return NextResponse.json(invoice)
  } catch (error) {
    console.error("Error updating invoice:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/invoices/[id] - Delete invoice
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await prisma.invoice.delete({
      where: {
        id: params.id,
        createdById: session.user.id,
      },
    })

    // Log audit trail
    await logAudit({
      entity: "Invoice",
      entityId: params.id,
      action: "DELETE",
      userId: session.user.id,
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
    })

    return NextResponse.json({ message: "Invoice deleted successfully" })
  } catch (error) {
    console.error("Error deleting invoice:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PATCH /api/invoices/[id] - Update invoice status
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { status, paidDate } = body

    const invoice = await prisma.invoice.update({
      where: {
        id: params.id,
        createdById: session.user.id,
      },
      data: {
        status,
        ...(status === "PAID" && paidDate && { paidDate: new Date(paidDate) }),
      },
      include: {
        client: true,
        lineItems: true,
      },
    })

    // Log status change
    await logAudit({
      entity: "Invoice",
      entityId: invoice.id,
      action: "STATUS_CHANGE",
      userId: session.user.id,
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      invoiceId: invoice.id,
      changes: { status },
    })

    return NextResponse.json(invoice)
  } catch (error) {
    console.error("Error updating invoice status:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
