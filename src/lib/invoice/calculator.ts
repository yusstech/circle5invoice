import { Decimal } from '@prisma/client/runtime/library'

export interface LineItem {
  quantity: number | Decimal
  unitPrice: number | Decimal
}

export interface InvoiceTotals {
  subtotal: Decimal
  taxAmount: Decimal
  total: Decimal
}

export function calculateInvoiceTotals(
  lineItems: LineItem[],
  taxRate: number | Decimal
): InvoiceTotals {
  // Convert tax rate to Decimal
  const taxRateDecimal = new Decimal(taxRate)

  // Calculate subtotal
  const subtotal = lineItems.reduce((sum, item) => {
    const quantity = new Decimal(item.quantity)
    const unitPrice = new Decimal(item.unitPrice)
    return sum.plus(quantity.times(unitPrice))
  }, new Decimal(0))

  // Calculate tax amount
  const taxAmount = subtotal.times(taxRateDecimal.dividedBy(100))

  // Calculate total
  const total = subtotal.plus(taxAmount)

  return {
    subtotal,
    taxAmount,
    total,
  }
}

export function calculateLineItemAmount(
  quantity: number | Decimal,
  unitPrice: number | Decimal
): Decimal {
  return new Decimal(quantity).times(new Decimal(unitPrice))
}
