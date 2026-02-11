'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, Banknote } from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function PaymentsPage() {
  const [stateFilter, setStateFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')

  const { data: paymentsResponse, isLoading } = useQuery({
    queryKey: ['payments', stateFilter, typeFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('limit', '200')
      if (stateFilter !== 'all') params.append('state', stateFilter)
      if (typeFilter !== 'all') params.append('payment_type', typeFilter)

      const res = await fetch(`${API_URL}/api/accounting/payments?${params}`)
      return res.json()
    }
  })

  const payments = paymentsResponse?.data || []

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

  return (
    <div className="p-6 space-y-6">
      <div>
        <Link href="/accounting" className="text-[#714B67] hover:underline flex items-center gap-1 mb-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Accounting
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Banknote className="w-8 h-8 text-[#714B67]" />
          Payments
        </h1>
        <p className="text-gray-500 mt-1">View all payments</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment List</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="inbound">Inbound (Received)</SelectItem>
                <SelectItem value="outbound">Outbound (Sent)</SelectItem>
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

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(10)].map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-gray-500">
                    <th className="pb-3">Number</th>
                    <th className="pb-3">Partner</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Journal</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3 text-right">Amount</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment: any) => (
                    <tr key={payment.id} className="border-b hover:bg-gray-50 cursor-pointer" onClick={() => window.location.href = `/accounting/payments/${payment.id}`}>
                      <td className="py-3">
                        <Link
                          href={`/accounting/payments/${payment.id}`}
                          className="font-medium text-[#714B67] hover:underline"
                        >
                          {payment.name}
                        </Link>
                      </td>
                      <td className="py-3 text-sm">{payment.partner_name || '-'}</td>
                      <td className="py-3 text-sm">
                        <Badge variant="outline">
                          {payment.payment_type === 'inbound' ? '↓ Received' : '↑ Sent'}
                        </Badge>
                      </td>
                      <td className="py-3 text-sm text-gray-600">
                        {payment.journal_name || '-'}
                      </td>
                      <td className="py-3 text-sm text-gray-600">
                        {payment.date ? format(new Date(payment.date), 'MMM d, yyyy') : '-'}
                      </td>
                      <td className="py-3 text-right font-medium">
                        {formatCurrency(payment.amount)}
                      </td>
                      <td className="py-3">
                        <Badge className={getStateColor(payment.state)}>
                          {payment.state}
                        </Badge>
                      </td>
                      <td className="py-3 text-sm text-gray-600">
                        {payment.ref || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {payments.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No payments found
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
