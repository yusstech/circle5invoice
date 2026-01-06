"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/StatusBadge"
import { formatCurrency, formatDate } from "@/lib/utils"

interface DashboardStats {
  totalRevenue: number
  pendingAmount: number
  overdueAmount: number
  totalInvoices: number
  paidInvoices: number
  pendingInvoices: number
  overdueInvoices: number
}

interface RecentInvoice {
  id: string
  invoiceNumber: string
  status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE" | "CANCELLED"
  issueDate: string
  total: string
  client: {
    name: string
  }
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    pendingAmount: 0,
    overdueAmount: 0,
    totalInvoices: 0,
    paidInvoices: 0,
    pendingInvoices: 0,
    overdueInvoices: 0,
  })
  const [recentInvoices, setRecentInvoices] = useState<RecentInvoice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  async function fetchDashboardData() {
    try {
      const response = await fetch("/api/invoices")
      if (response.ok) {
        const invoices = await response.json()

        // Calculate stats
        const totalRevenue = invoices
          .filter((inv: any) => inv.status === "PAID")
          .reduce((sum: number, inv: any) => sum + parseFloat(inv.total), 0)

        const pendingAmount = invoices
          .filter((inv: any) => inv.status === "PENDING")
          .reduce((sum: number, inv: any) => sum + parseFloat(inv.total), 0)

        const overdueAmount = invoices
          .filter((inv: any) => inv.status === "OVERDUE")
          .reduce((sum: number, inv: any) => sum + parseFloat(inv.total), 0)

        setStats({
          totalRevenue,
          pendingAmount,
          overdueAmount,
          totalInvoices: invoices.length,
          paidInvoices: invoices.filter((inv: any) => inv.status === "PAID").length,
          pendingInvoices: invoices.filter((inv: any) => inv.status === "PENDING").length,
          overdueInvoices: invoices.filter((inv: any) => inv.status === "OVERDUE").length,
        })

        // Get recent invoices (last 5)
        setRecentInvoices(invoices.slice(0, 5))
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="text-center py-12">
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome to Circle5Eco Invoice Management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(stats.totalRevenue)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {stats.paidInvoices} paid invoice{stats.paidInvoices !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Pending Amount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {formatCurrency(stats.pendingAmount)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {stats.pendingInvoices} pending invoice{stats.pendingInvoices !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Overdue Amount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(stats.overdueAmount)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {stats.overdueInvoices} overdue invoice{stats.overdueInvoices !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Invoices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {stats.totalInvoices}
            </div>
            <p className="text-xs text-gray-500 mt-1">All time</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Link href="/invoices/new">
              <Button>+ New Invoice</Button>
            </Link>
            <Link href="/clients/new">
              <Button variant="outline">+ New Client</Button>
            </Link>
            <Link href="/invoices?status=PENDING">
              <Button variant="outline">View Pending Invoices</Button>
            </Link>
            <Link href="/invoices?status=OVERDUE">
              <Button variant="outline">View Overdue Invoices</Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Recent Invoices */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Invoices</CardTitle>
          <Link href="/invoices">
            <Button variant="outline" size="sm">
              View All
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentInvoices.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No invoices yet</p>
              <Link href="/invoices/new">
                <Button>Create Your First Invoice</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentInvoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1">
                    <Link
                      href={`/invoices/${invoice.id}`}
                      className="text-green-600 hover:text-green-800 font-medium"
                    >
                      {invoice.invoiceNumber}
                    </Link>
                    <p className="text-sm text-gray-600 mt-1">{invoice.client.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDate(invoice.issueDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(parseFloat(invoice.total))}</p>
                    </div>
                    <StatusBadge status={invoice.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
