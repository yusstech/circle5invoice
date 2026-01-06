"use client"

import { useRouter } from "next/navigation"
import { InvoiceForm } from "@/components/InvoiceForm"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export default function NewInvoicePage() {
  const router = useRouter()

  async function handleSubmit(data: any) {
    try {
      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        const invoice = await response.json()
        router.push(`/invoices/${invoice.id}`)
        router.refresh()
      } else {
        const error = await response.json()
        alert(error.error || "Failed to create invoice")
      }
    } catch (error) {
      console.error("Error creating invoice:", error)
      alert("Failed to create invoice")
    }
  }

  function handleCancel() {
    router.push("/invoices")
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <Card>
        <CardHeader>
          <CardTitle>New Invoice</CardTitle>
          <CardDescription>
            Create a new invoice for your client
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InvoiceForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            submitLabel="Create Invoice"
          />
        </CardContent>
      </Card>
    </div>
  )
}
