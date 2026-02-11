'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft, ShoppingCart, User, Building2, Calendar,
  FileText, DollarSign, Package
} from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface OrderLine {
  id: number
  product_name: string
  name: string
  product_uom_qty: number
  price_unit: number
  discount: number
  price_subtotal: number
  price_total: number
}

interface SaleOrder {
  id: number
  name: string
  state: string
  date_order: string
  validity_date: string | null
  partner_name: string
  partner_email: string | null
  partner_phone: string | null
  salesperson_name: string | null
  opportunity_name: string | null
  amount_untaxed: number
  amount_tax: number
  amount_total: number
  invoice_status: string
  lines: OrderLine[]
}

export default function SaleOrderDetailPage() {
  const params = useParams()
  const id = params?.id

  const { data: order, isLoading } = useQuery<SaleOrder>({
    queryKey: ['sale-order', id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/sales/${id}`)
      if (!res.ok) throw new Error('Failed to fetch order')
      return res.json()
    },
    enabled: !!id
  })

  if (isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <Skeleton className="h-64 w-full mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Sales order not found</p>
        <Link href="/sales">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Sales
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <Link href="/sales">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Sales
        </Button>
      </Link>

      {/* Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <ShoppingCart className="h-8 w-8 text-[#714B67]" />
                <h1 className="text-3xl font-bold text-gray-900">{order.name}</h1>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge
                  variant={order.state === 'sale' ? 'default' : 'secondary'}
                  className={`text-base px-3 py-1 ${order.state === 'sale' ? 'bg-green-600' : ''}`}
                >
                  {order.state}
                </Badge>
                {order.invoice_status && (
                  <Badge variant="outline" className={`text-base px-3 py-1 ${
                    order.invoice_status === 'invoiced' ? 'bg-blue-50 text-blue-700' :
                    order.invoice_status === 'to invoice' ? 'bg-orange-50 text-orange-700' :
                    'bg-gray-50 text-gray-700'
                  }`}>
                    {order.invoice_status}
                  </Badge>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2 text-gray-700">
                  <Building2 className="h-4 w-4 text-[#714B67]" />
                  <span className="font-medium">Customer:</span>
                  <span>{order.partner_name}</span>
                </div>
                {order.date_order && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">Order Date:</span>
                    <span>{format(new Date(order.date_order), 'MMM d, yyyy')}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-1">Total Amount</p>
              <p className="text-3xl font-bold text-[#714B67]">
                ${order.amount_total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Financial Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Financial Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Untaxed Amount</span>
              <span className="font-semibold">
                ${order.amount_untaxed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tax</span>
              <span className="font-semibold">
                ${order.amount_tax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t">
              <span className="text-gray-900 font-medium">Total</span>
              <span className="font-bold text-lg text-[#714B67]">
                ${order.amount_total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Order Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Order Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {order.salesperson_name && (
              <div>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <User className="h-3 w-3" />
                  Salesperson
                </p>
                <p className="font-medium">{order.salesperson_name}</p>
              </div>
            )}
            {order.validity_date && (
              <div>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Valid Until
                </p>
                <p className="font-medium">
                  {format(new Date(order.validity_date), 'MMM d, yyyy')}
                </p>
              </div>
            )}
            {order.opportunity_name && (
              <div>
                <p className="text-sm text-gray-500">From Opportunity</p>
                <p className="font-medium">{order.opportunity_name}</p>
              </div>
            )}
            {order.invoice_status && (
              <div>
                <p className="text-sm text-gray-500">Invoice Status</p>
                <Badge variant="outline" className={
                  order.invoice_status === 'invoiced' ? 'bg-blue-50 text-blue-700' :
                  order.invoice_status === 'to invoice' ? 'bg-orange-50 text-orange-700' :
                  'bg-gray-50 text-gray-700'
                }>
                  {order.invoice_status}
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order Lines */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Order Lines ({order.lines.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr className="text-left text-sm text-gray-500">
                  <th className="pb-3 font-medium">Product</th>
                  <th className="pb-3 font-medium text-right">Quantity</th>
                  <th className="pb-3 font-medium text-right">Unit Price</th>
                  <th className="pb-3 font-medium text-right">Discount</th>
                  <th className="pb-3 font-medium text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.lines.map((line) => (
                  <tr key={line.id} className="border-b last:border-0">
                    <td className="py-3">
                      <div>
                        <p className="font-medium text-gray-900">{line.product_name || 'Product'}</p>
                        {line.name && line.name !== line.product_name && (
                          <p className="text-sm text-gray-500 mt-1">{line.name}</p>
                        )}
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <span className="font-medium">{line.product_uom_qty}</span>
                    </td>
                    <td className="py-3 text-right">
                      <span className="font-medium">
                        ${line.price_unit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {line.discount > 0 ? (
                        <span className="text-orange-600 font-medium">{line.discount}%</span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <span className="font-bold text-[#714B67]">
                        ${line.price_subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
