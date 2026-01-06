import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { clientSchema } from "@/lib/validators/client"
import { logAudit, getClientIp, getUserAgent } from "@/lib/audit/logger"

// GET /api/clients/[id] - Get single client
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const client = await prisma.client.findUnique({
      where: {
        id: params.id,
        createdById: session.user.id,
      },
      include: {
        invoices: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    })

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 })
    }

    return NextResponse.json(client)
  } catch (error) {
    console.error("Error fetching client:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT /api/clients/[id] - Update client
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
    const validated = clientSchema.safeParse(body)

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0].message },
        { status: 400 }
      )
    }

    // Get current client for audit
    const currentClient = await prisma.client.findUnique({
      where: { id: params.id, createdById: session.user.id },
    })

    if (!currentClient) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 })
    }

    const client = await prisma.client.update({
      where: {
        id: params.id,
        createdById: session.user.id,
      },
      data: validated.data,
    })

    // Log audit trail
    await logAudit({
      entity: "Client",
      entityId: client.id,
      action: "UPDATE",
      userId: session.user.id,
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      changes: { before: currentClient, after: validated.data },
    })

    return NextResponse.json(client)
  } catch (error) {
    console.error("Error updating client:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/clients/[id] - Soft delete client
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Soft delete by setting isActive to false
    const client = await prisma.client.update({
      where: {
        id: params.id,
        createdById: session.user.id,
      },
      data: {
        isActive: false,
      },
    })

    // Log audit trail
    await logAudit({
      entity: "Client",
      entityId: client.id,
      action: "DELETE",
      userId: session.user.id,
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
    })

    return NextResponse.json({ message: "Client deleted successfully" })
  } catch (error) {
    console.error("Error deleting client:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
