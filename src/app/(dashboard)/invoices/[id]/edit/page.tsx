"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { InvoiceForm } from "@/components/InvoiceForm"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export default function EditInvoicePage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [invoice, setInvoice] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInvoice()
  }, [])

  async function fetchInvoice() {
    try {
      const response = await fetch(`/api/invoices/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        // Transform data for the form
        const formData = {
          clientId: data.clientId,
          issueDate: new Date(data.issueDate).toISOString().split("T")[0],
          dueDate: new Date(data.dueDate).toISOString().split("T")[0],
          lineItems: data.lineItems.map((item: any) => ({
            description: item.description,
            quantity: parseFloat(item.quantity),
            unitPrice: parseFloat(item.unitPrice),
          })),
          taxRate: parseFloat(data.taxRate),
          paymentTerms: data.paymentTerms || "",
          notes: data.notes || "",
          status: data.status,
        }
        setInvoice(formData)
      } else {
        alert("Invoice not found")
        router.push("/invoices")
      }
    } catch (error) {
      console.error("Error fetching invoice:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(data: any) {
    try {
      const response = await fetch(`/api/invoices/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        router.push(`/invoices/${params.id}`)
        router.refresh()
      } else {
        const error = await response.json()
        alert(error.error || "Failed to update invoice")
      }
    } catch (error) {
      console.error("Error updating invoice:", error)
      alert("Failed to update invoice")
    }
  }

  function handleCancel() {
    router.push(`/invoices/${params.id}`)
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-6xl">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">Loading invoice...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!invoice) {
    return null
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <Card>
        <CardHeader>
          <CardTitle>Edit Invoice</CardTitle>
          <CardDescription>
            Update invoice information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InvoiceForm
            defaultValues={invoice}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            submitLabel="Update Invoice"
          />
        </CardContent>
      </Card>
    </div>
  )
}
