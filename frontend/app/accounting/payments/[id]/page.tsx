'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft, Banknote, DollarSign, User, Mail, Phone,
  Calendar, FileText, Building
} from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function PaymentDetailPage() {
  const params = useParams()
  const id = params?.id

  const { data: payment, isLoading } = useQuery({
    queryKey: ['payment', id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/accounting/payments/${id}`)
      if (!res.ok) throw new Error('Failed to fetch payment')
      return res.json()
    },
    enabled: !!id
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

  if (isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <Skeleton className="h-48 w-full mb-6" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!payment) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Payment not found</p>
        <Link href="/accounting/payments">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Payments
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <Link href="/accounting/payments">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Payments
        </Button>
      </Link>

      {/* Payment Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Banknote className="h-8 w-8 text-[#714B67]" />
                <h1 className="text-3xl font-bold text-gray-900">{payment.name}</h1>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge className={getStateColor(payment.state)}>
                  {payment.state}
                </Badge>
                {payment.payment_type && (
                  <Badge variant="outline" className="capitalize">
                    {payment.payment_type === 'inbound' ? '↓ Received' : '↑ Sent'}
                  </Badge>
                )}
                {payment.partner_type && (
                  <Badge variant="outline" className="capitalize">
                    {payment.partner_type}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Amount */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Payment Amount</p>
              <p className="text-4xl font-bold text-[#714B67]">
                {formatCurrency(payment.amount)}
              </p>
            </div>
            <DollarSign className="h-12 w-12 text-gray-300" />
          </div>
        </CardContent>
      </Card>

      {/* Payment Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="h-5 w-5" />
              Partner Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {payment.partner_name && (
              <div className="flex items-center gap-2 text-gray-700">
                <Building className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Partner:</span>
                <span>{payment.partner_name}</span>
              </div>
            )}
            {payment.partner_email && (
              <div className="flex items-center gap-2 text-gray-700">
                <Mail className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Email:</span>
                <a
                  href={`mailto:${payment.partner_email}`}
                  className="text-[#714B67] hover:underline"
                >
                  {payment.partner_email}
                </a>
              </div>
            )}
            {payment.partner_phone && (
              <div className="flex items-center gap-2 text-gray-700">
                <Phone className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Phone:</span>
                <a
                  href={`tel:${payment.partner_phone}`}
                  className="text-[#714B67] hover:underline"
                >
                  {payment.partner_phone}
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5" />
              Payment Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {payment.journal_name && (
              <div className="flex items-center gap-2 text-gray-700">
                <FileText className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Journal:</span>
                <span>{payment.journal_name}</span>
              </div>
            )}
            {payment.date && (
              <div className="flex items-center gap-2 text-gray-700">
                <Calendar className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Payment Date:</span>
                <span>{format(new Date(payment.date), 'MMM d, yyyy')}</span>
              </div>
            )}
            {payment.ref && (
              <div className="flex items-center gap-2 text-gray-700">
                <FileText className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Reference:</span>
                <span>{payment.ref}</span>
              </div>
            )}
            {payment.payment_method_line_name && (
              <div className="flex items-center gap-2 text-gray-700">
                <Banknote className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Payment Method:</span>
                <span>{payment.payment_method_line_name}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Additional Info */}
      {payment.communication && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Memo / Communication</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">{payment.communication}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
