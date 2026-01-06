"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LineItemEditor, type LineItem } from "@/components/LineItemEditor"
import { formatCurrency } from "@/lib/utils"

interface Client {
  id: string
  name: string
  email: string
}

interface InvoiceFormData {
  clientId: string
  issueDate: string
  dueDate: string
  lineItems: LineItem[]
  taxRate: number
  paymentTerms: string
  notes: string
  status: string
}

interface InvoiceFormProps {
  defaultValues?: Partial<InvoiceFormData>
  onSubmit: (data: InvoiceFormData) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}

export function InvoiceForm({
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel = "Save Invoice",
}: InvoiceFormProps) {
  const [clients, setClients] = useState<Client[]>([])
  const [formData, setFormData] = useState<InvoiceFormData>({
    clientId: defaultValues?.clientId || "",
    issueDate: defaultValues?.issueDate || new Date().toISOString().split("T")[0],
    dueDate: defaultValues?.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    lineItems: defaultValues?.lineItems || [],
    taxRate: defaultValues?.taxRate || 0,
    paymentTerms: defaultValues?.paymentTerms || "Net 30",
    notes: defaultValues?.notes || "",
    status: defaultValues?.status || "DRAFT",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchClients()
  }, [])

  async function fetchClients() {
    try {
      const response = await fetch("/api/clients")
      if (response.ok) {
        const data = await response.json()
        setClients(data)
      }
    } catch (error) {
      console.error("Error fetching clients:", error)
    }
  }

  function calculateSubtotal(): number {
    return formData.lineItems.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    )
  }

  function calculateTax(): number {
    return calculateSubtotal() * (formData.taxRate / 100)
  }

  function calculateTotal(): number {
    return calculateSubtotal() + calculateTax()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (formData.lineItems.length === 0) {
      alert("Please add at least one line item")
      return
    }

    if (!formData.clientId) {
      alert("Please select a client")
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        ...formData,
        issueDate: new Date(formData.issueDate).toISOString(),
        dueDate: new Date(formData.dueDate).toISOString(),
      } as any)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Client and Dates Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="clientId">
            Client <span className="text-red-500">*</span>
          </Label>
          <select
            id="clientId"
            value={formData.clientId}
            onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
            required
            className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
          >
            <option value="">Select a client</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
          >
            <option value="DRAFT">Draft</option>
            <option value="PENDING">Pending</option>
            <option value="PAID">Paid</option>
            <option value="OVERDUE">Overdue</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="issueDate">
            Issue Date <span className="text-red-500">*</span>
          </Label>
          <Input
            id="issueDate"
            type="date"
            value={formData.issueDate}
            onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="dueDate">
            Due Date <span className="text-red-500">*</span>
          </Label>
          <Input
            id="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            required
          />
        </div>
      </div>

      {/* Line Items Section */}
      <LineItemEditor
        items={formData.lineItems}
        onChange={(lineItems) => setFormData({ ...formData, lineItems })}
      />

      {/* Tax and Payment Terms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="taxRate">Tax Rate (%)</Label>
          <Input
            id="taxRate"
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={formData.taxRate}
            onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="paymentTerms">Payment Terms</Label>
          <Input
            id="paymentTerms"
            value={formData.paymentTerms}
            onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
            placeholder="e.g., Net 30, Due on receipt"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
            placeholder="Additional notes or terms..."
          />
        </div>
      </div>

      {/* Totals Summary */}
      {formData.lineItems.length > 0 && (
        <div className="border-t pt-6">
          <div className="max-w-md ml-auto space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium">{formatCurrency(calculateSubtotal())}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tax ({formData.taxRate}%):</span>
              <span className="font-medium">{formatCurrency(calculateTax())}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-2">
              <span>Total:</span>
              <span className="text-green-600">{formatCurrency(calculateTotal())}</span>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-4 pt-6 border-t">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
