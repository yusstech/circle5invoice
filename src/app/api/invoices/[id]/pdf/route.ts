import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { logAudit, getClientIp, getUserAgent } from "@/lib/audit/logger"
import { renderToBuffer } from "@react-pdf/renderer"
import { InvoicePDF } from "@/components/InvoicePDF"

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

    // Generate PDF
    const pdfBuffer = await renderToBuffer(<InvoicePDF invoice={invoice} />)

    // Log PDF generation
    await logAudit({
      entity: "Invoice",
      entityId: invoice.id,
      action: "PDF_GENERATED",
      userId: session.user.id,
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      invoiceId: invoice.id,
    })

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`,
      },
    })
  } catch (error) {
    console.error("Error generating PDF:", error)
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    )
  }
}
