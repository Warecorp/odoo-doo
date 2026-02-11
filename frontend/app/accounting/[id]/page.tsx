'use client'

import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ArrowLeft, FileText, User, Calendar, DollarSign } from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'
import { useParams } from 'next/navigation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function InvoiceDetailPage() {
  const params = useParams()
  const id = params.id

  const { data: invoice, isLoading } = useQuery({
    queryKey: ['invoice', id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/accounting/invoices/${id}`)
      if (!res.ok) throw new Error('Invoice not found')
      return res.json()
    }
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0)
  }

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

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-gray-500">Invoice not found</p>
            <Link href="/accounting" className="text-[#714B67] hover:underline mt-2 inline-block">
              ← Back to Accounting
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <Link href="/accounting" className="text-[#714B67] hover:underline flex items-center gap-1 mb-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Accounting
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <FileText className="w-8 h-8 text-[#714B67]" />
          {invoice.name}
        </h1>
        <p className="text-gray-500 mt-1">{getMoveTypeLabel(invoice.move_type)}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <User className="w-8 h-8 text-[#714B67]" />
              <div>
                <p className="text-sm text-gray-500">Partner</p>
                <p className="font-medium">{invoice.partner_name || '-'}</p>
                {invoice.partner_email && (
                  <p className="text-xs text-gray-500">{invoice.partner_email}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-[#714B67]" />
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium">
                  {invoice.invoice_date ? format(new Date(invoice.invoice_date), 'MMM d, yyyy') : '-'}
                </p>
                {invoice.invoice_date_due && (
                  <p className="text-xs text-gray-500">
                    Due: {format(new Date(invoice.invoice_date_due), 'MMM d, yyyy')}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">Total Amount</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(invoice.amount_total)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Journal:</span>
              <span className="font-medium">{invoice.journal_name || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">State:</span>
              <Badge className={getStateColor(invoice.state)}>{invoice.state}</Badge>
            </div>
            {invoice.payment_state && (
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Status:</span>
                <Badge variant="outline">{invoice.payment_state}</Badge>
              </div>
            )}
            {invoice.ref && (
              <div className="flex justify-between">
                <span className="text-gray-500">Reference:</span>
                <span className="font-medium">{invoice.ref}</span>
              </div>
            )}
            {invoice.invoice_origin && (
              <div className="flex justify-between">
                <span className="text-gray-500">Source:</span>
                <span className="font-medium">{invoice.invoice_origin}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Amounts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Untaxed:</span>
              <span className="font-medium">{formatCurrency(invoice.amount_untaxed)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Tax:</span>
              <span className="font-medium">{formatCurrency(invoice.amount_tax)}</span>
            </div>
            <div className="flex justify-between border-t pt-3">
              <span className="font-medium">Total:</span>
              <span className="text-xl font-bold text-[#714B67]">
                {formatCurrency(invoice.amount_total)}
              </span>
            </div>
            {invoice.amount_residual !== 0 && (
              <div className="flex justify-between text-red-600">
                <span>Amount Due:</span>
                <span className="font-medium">{formatCurrency(invoice.amount_residual)}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Invoice Lines */}
      {invoice.lines && invoice.lines.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Invoice Lines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-gray-500">
                    <th className="pb-3">Description</th>
                    <th className="pb-3">Account</th>
                    <th className="pb-3 text-right">Quantity</th>
                    <th className="pb-3 text-right">Unit Price</th>
                    <th className="pb-3 text-right">Debit</th>
                    <th className="pb-3 text-right">Credit</th>
                    <th className="pb-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.lines.map((line: any) => (
                    <tr key={line.id} className="border-b">
                      <td className="py-3">
                        <div>
                          <p className="font-medium">{line.name || '-'}</p>
                          {line.product_name && (
                            <p className="text-sm text-gray-500">{line.product_name}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 text-sm">
                        {line.account_code && <span className="text-gray-500">{line.account_code} - </span>}
                        {line.account_name || '-'}
                      </td>
                      <td className="py-3 text-right text-sm">{line.quantity || '-'}</td>
                      <td className="py-3 text-right text-sm">
                        {line.price_unit ? formatCurrency(line.price_unit) : '-'}
                      </td>
                      <td className="py-3 text-right text-sm">
                        {line.debit ? formatCurrency(line.debit) : '-'}
                      </td>
                      <td className="py-3 text-right text-sm">
                        {line.credit ? formatCurrency(line.credit) : '-'}
                      </td>
                      <td className="py-3 text-right font-medium">
                        {formatCurrency(line.price_subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      {invoice.narration && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-gray-700">{invoice.narration}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
