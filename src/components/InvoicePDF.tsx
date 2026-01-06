import React from "react"
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer"
import { BRANDING } from "@/config/branding"

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: BRANDING.colors.primary,
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 24,
    fontWeight: "bold",
    color: BRANDING.colors.primary,
    marginBottom: 5,
  },
  companyTagline: {
    fontSize: 10,
    color: "#666",
    marginBottom: 10,
  },
  companyContact: {
    fontSize: 9,
    color: "#666",
    lineHeight: 1.4,
  },
  invoiceTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    textAlign: "right",
  },
  invoiceNumber: {
    fontSize: 12,
    color: "#666",
    textAlign: "right",
    marginTop: 5,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  infoLabel: {
    width: 100,
    color: "#666",
    fontSize: 10,
  },
  infoValue: {
    flex: 1,
    fontSize: 10,
    color: "#333",
  },
  billTo: {
    marginBottom: 20,
  },
  clientName: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  clientInfo: {
    fontSize: 9,
    color: "#666",
    lineHeight: 1.4,
  },
  table: {
    marginTop: 20,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: BRANDING.colors.primary,
    color: "white",
    padding: 8,
    fontWeight: "bold",
    fontSize: 10,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    padding: 8,
    fontSize: 9,
  },
  tableRowAlt: {
    backgroundColor: "#f9f9f9",
  },
  col1: {
    flex: 3,
  },
  col2: {
    flex: 1,
    textAlign: "right",
  },
  col3: {
    flex: 1,
    textAlign: "right",
  },
  col4: {
    flex: 1,
    textAlign: "right",
  },
  totalsSection: {
    marginLeft: "auto",
    width: 250,
    marginTop: 10,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
    fontSize: 10,
  },
  totalLabel: {
    color: "#666",
  },
  totalValue: {
    fontWeight: "bold",
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: 2,
    borderTopColor: "#333",
    fontSize: 14,
    fontWeight: "bold",
  },
  grandTotalValue: {
    color: BRANDING.colors.primary,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    paddingTop: 10,
    fontSize: 8,
    color: "#666",
    textAlign: "center",
  },
  notes: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#f9f9f9",
    borderRadius: 4,
  },
  notesTitle: {
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 5,
  },
  notesText: {
    fontSize: 9,
    color: "#666",
    lineHeight: 1.4,
  },
})

interface InvoicePDFProps {
  invoice: {
    invoiceNumber: string
    issueDate: Date
    dueDate: Date
    status: string
    subtotal: any
    taxRate: any
    taxAmount: any
    total: any
    paymentTerms?: string | null
    notes?: string | null
    client: {
      name: string
      email: string
      phone?: string | null
      address?: string | null
      city?: string | null
      state?: string | null
      zipCode?: string | null
    }
    lineItems: Array<{
      description: string
      quantity: any
      unitPrice: any
      amount: any
    }>
  }
}

function formatCurrency(value: any): string {
  const num = typeof value === "string" ? parseFloat(value) : Number(value)
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(num)
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export function InvoicePDF({ invoice }: InvoicePDFProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>{BRANDING.companyName}</Text>
            <Text style={styles.companyTagline}>{BRANDING.tagline}</Text>
            <View style={styles.companyContact}>
              <Text>{BRANDING.contact.address}</Text>
              <Text>
                {BRANDING.contact.city}, {BRANDING.contact.state} {BRANDING.contact.zipCode}
              </Text>
              <Text>{BRANDING.contact.email}</Text>
              <Text>{BRANDING.contact.phone}</Text>
              <Text>Tax ID: {BRANDING.taxId}</Text>
            </View>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceNumber}>{invoice.invoiceNumber}</Text>
          </View>
        </View>

        {/* Bill To & Invoice Details */}
        <View style={{ flexDirection: "row", marginBottom: 20 }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Bill To:</Text>
            <Text style={styles.clientName}>{invoice.client.name}</Text>
            <View style={styles.clientInfo}>
              <Text>{invoice.client.email}</Text>
              {invoice.client.phone && <Text>{invoice.client.phone}</Text>}
              {invoice.client.address && <Text>{invoice.client.address}</Text>}
              {(invoice.client.city || invoice.client.state || invoice.client.zipCode) && (
                <Text>
                  {[invoice.client.city, invoice.client.state, invoice.client.zipCode]
                    .filter(Boolean)
                    .join(", ")}
                </Text>
              )}
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Issue Date:</Text>
              <Text style={styles.infoValue}>{formatDate(invoice.issueDate)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Due Date:</Text>
              <Text style={styles.infoValue}>{formatDate(invoice.dueDate)}</Text>
            </View>
            {invoice.paymentTerms && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Payment Terms:</Text>
                <Text style={styles.infoValue}>{invoice.paymentTerms}</Text>
              </View>
            )}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Status:</Text>
              <Text style={styles.infoValue}>{invoice.status}</Text>
            </View>
          </View>
        </View>

        {/* Line Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.col1}>Description</Text>
            <Text style={styles.col2}>Qty</Text>
            <Text style={styles.col3}>Unit Price</Text>
            <Text style={styles.col4}>Amount</Text>
          </View>
          {invoice.lineItems.map((item, index) => (
            <View
              key={index}
              style={[styles.tableRow, index % 2 === 1 && styles.tableRowAlt]}
            >
              <Text style={styles.col1}>{item.description}</Text>
              <Text style={styles.col2}>{Number(item.quantity)}</Text>
              <Text style={styles.col3}>{formatCurrency(item.unitPrice)}</Text>
              <Text style={styles.col4}>{formatCurrency(item.amount)}</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal:</Text>
            <Text style={styles.totalValue}>{formatCurrency(invoice.subtotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>
              Tax ({Number(invoice.taxRate).toFixed(2)}%):
            </Text>
            <Text style={styles.totalValue}>{formatCurrency(invoice.taxAmount)}</Text>
          </View>
          <View style={styles.grandTotal}>
            <Text>Total:</Text>
            <Text style={styles.grandTotalValue}>{formatCurrency(invoice.total)}</Text>
          </View>
        </View>

        {/* Notes */}
        {invoice.notes && (
          <View style={styles.notes}>
            <Text style={styles.notesTitle}>Notes:</Text>
            <Text style={styles.notesText}>{invoice.notes}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for your business!</Text>
          <Text>
            For questions about this invoice, please contact {BRANDING.contact.email}
          </Text>
        </View>
      </Page>
    </Document>
  )
}
