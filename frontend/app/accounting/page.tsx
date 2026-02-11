'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CreditCard, DollarSign, FileText, TrendingUp, TrendingDown } from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function AccountingPage() {
  const [moveTypeFilter, setMoveTypeFilter] = useState('all')
  const [stateFilter, setStateFilter] = useState('all')

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['accounting-stats'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/accounting/stats`)
      return res.json()
    }
  })

  const { data: invoicesResponse, isLoading: invoicesLoading } = useQuery({
    queryKey: ['invoices', moveTypeFilter, stateFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('limit', '100')
      if (moveTypeFilter !== 'all') params.append('move_type', moveTypeFilter)
      if (stateFilter !== 'all') params.append('state', stateFilter)

      const res = await fetch(`${API_URL}/api/accounting/invoices?${params}`)
      return res.json()
    }
  })

  const invoices = invoicesResponse?.data || []

  const getStateColor = (state: string) => {
    switch (state) {
      case 'posted': return 'bg-green-100 text-green-800'
      case 'draft': return 'bg-gray-100 text-gray-800'
      case 'cancel': return 'bg-red-100 text-red-800'
      default: return 'bg-blue-100 text-blue-800'
    }
  }

  const getMoveTypeLabel = (moveType: string) => {
    switch (moveType) {
      case 'out_invoice': return 'Customer Invoice'
      case 'out_refund': return 'Customer Credit Note'
      case 'in_invoice': return 'Vendor Bill'
      case 'in_refund': return 'Vendor Refund'
      case 'entry': return 'Journal Entry'
      default: return moveType
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0)
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <CreditCard className="w-8 h-8 text-[#714B67]" />
          Accounting
        </h1>
        <p className="text-gray-500 mt-1">Manage invoices, bills, and payments</p>
      </div>

      {/* Stats */}
      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              setMoveTypeFilter('out_invoice')
              setStateFilter('all')
            }}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Invoiced</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(stats.total_invoiced)}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              setMoveTypeFilter('in_invoice')
              setStateFilter('all')
            }}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Bills</p>
                  <p className="text-2xl font-bold text-red-600">
                    {formatCurrency(stats.total_bills)}
                  </p>
                </div>
                <TrendingDown className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              setMoveTypeFilter('all')
              setStateFilter('posted')
            }}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Outstanding</p>
                  <p className="text-2xl font-bold text-[#714B67]">
                    {formatCurrency(stats.total_outstanding)}
                  </p>
                </div>
                <FileText className="w-8 h-8 text-[#714B67]" />
              </div>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              setMoveTypeFilter('all')
              setStateFilter('all')
            }}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Invoices</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {stats.invoice_count + stats.bill_count}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Links */}
      <div className="flex gap-4">
        <Link href="/accounting/payments">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <p className="text-sm font-medium text-[#714B67]">View Payments →</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Invoices & Bills</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <Select value={moveTypeFilter} onValueChange={setMoveTypeFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="out_invoice">Customer Invoices</SelectItem>
                <SelectItem value="in_invoice">Vendor Bills</SelectItem>
                <SelectItem value="out_refund">Credit Notes</SelectItem>
                <SelectItem value="in_refund">Vendor Refunds</SelectItem>
              </SelectContent>
            </Select>

            <Select value={stateFilter} onValueChange={setStateFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="posted">Posted</SelectItem>
                <SelectItem value="cancel">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Invoices Table */}
          {invoicesLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-gray-500">
                    <th className="pb-3">Number</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Partner</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Due Date</th>
                    <th className="pb-3 text-right">Total</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice: any) => (
                    <tr key={invoice.id} className="border-b hover:bg-gray-50">
                      <td className="py-3">
                        <Link
                          href={`/accounting/${invoice.id}`}
                          className="text-[#714B67] hover:underline font-medium"
                        >
                          {invoice.name}
                        </Link>
                      </td>
                      <td className="py-3 text-sm text-gray-600">
                        {getMoveTypeLabel(invoice.move_type)}
                      </td>
                      <td className="py-3 text-sm">{invoice.partner_name || '-'}</td>
                      <td className="py-3 text-sm text-gray-600">
                        {invoice.date ? format(new Date(invoice.date), 'MMM d, yyyy') : '-'}
                      </td>
                      <td className="py-3 text-sm text-gray-600">
                        {invoice.invoice_date_due ? format(new Date(invoice.invoice_date_due), 'MMM d, yyyy') : '-'}
                      </td>
                      <td className="py-3 text-sm text-right font-medium">
                        {formatCurrency(invoice.amount_total)}
                      </td>
                      <td className="py-3">
                        <Badge className={getStateColor(invoice.state)}>
                          {invoice.state}
                        </Badge>
                      </td>
                      <td className="py-3 text-sm">
                        {invoice.payment_state && (
                          <Badge variant="outline">
                            {invoice.payment_state}
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {invoices.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No invoices found
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
