import { z } from "zod"

export const lineItemSchema = z.object({
  description: z.string().min(1, "Description is required").max(500),
  quantity: z.number().positive("Quantity must be positive"),
  unitPrice: z.number().positive("Unit price must be positive"),
})

export const invoiceSchema = z.object({
  clientId: z.string().min(1, "Client is required"),
  issueDate: z.date(),
  dueDate: z.date(),
  lineItems: z.array(lineItemSchema).min(1, "At least one line item is required"),
  taxRate: z.number().min(0).max(100),
  paymentTerms: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(['DRAFT', 'PENDING', 'PAID', 'OVERDUE', 'CANCELLED']).optional(),
}).refine((data) => data.dueDate >= data.issueDate, {
  message: "Due date must be on or after issue date",
  path: ["dueDate"],
})

export type InvoiceFormData = z.infer<typeof invoiceSchema>
export type LineItemFormData = z.infer<typeof lineItemSchema>
