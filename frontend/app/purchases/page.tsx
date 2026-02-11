'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ShoppingBag, DollarSign, FileText, TrendingDown } from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function PurchasesPage() {
  const [stateFilter, setStateFilter] = useState('all')

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['purchase-stats'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/purchases/stats`)
      return res.json()
    }
  })

  const { data: ordersResponse, isLoading: ordersLoading } = useQuery({
    queryKey: ['purchase-orders', stateFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('limit', '100')
      if (stateFilter !== 'all') params.append('state', stateFilter)

      const res = await fetch(`${API_URL}/api/purchases?${params}`)
      return res.json()
    }
  })

  const orders = ordersResponse?.data || []

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0)
  }

  const getStateColor = (state: string) => {
    switch (state) {
      case 'purchase': return 'bg-green-100 text-green-800'
      case 'done': return 'bg-blue-100 text-blue-800'
      case 'draft': return 'bg-gray-100 text-gray-800'
      case 'cancel': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <ShoppingBag className="w-8 h-8 text-[#714B67]" />
          Purchase Orders
        </h1>
        <p className="text-gray-500 mt-1">Manage vendor orders and procurement</p>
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
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Orders</p>
                  <p className="text-2xl font-bold text-[#714B67]">{stats.total_orders}</p>
                </div>
                <FileText className="w-8 h-8 text-[#714B67]" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Draft Orders</p>
                  <p className="text-2xl font-bold text-gray-600">{stats.draft_orders}</p>
                </div>
                <FileText className="w-8 h-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Confirmed</p>
                  <p className="text-2xl font-bold text-green-600">{stats.confirmed_orders}</p>
                </div>
                <FileText className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Amount</p>
                  <p className="text-2xl font-bold text-red-600">
                    {formatCurrency(stats.total_amount)}
                  </p>
                </div>
                <TrendingDown className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle>Purchase Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Select value={stateFilter} onValueChange={setStateFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="purchase">Purchase Order</SelectItem>
                <SelectItem value="done">Done</SelectItem>
                <SelectItem value="cancel">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {ordersLoading ? (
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
                    <th className="pb-3">Vendor</th>
                    <th className="pb-3">Order Date</th>
                    <th className="pb-3 text-right">Total</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order: any) => (
                    <tr key={order.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 font-medium text-[#714B67]">{order.name}</td>
                      <td className="py-3 text-sm">{order.partner_name || '-'}</td>
                      <td className="py-3 text-sm text-gray-600">
                        {order.date_order ? format(new Date(order.date_order), 'MMM d, yyyy') : '-'}
                      </td>
                      <td className="py-3 text-right font-medium">
                        {formatCurrency(order.amount_total)}
                      </td>
                      <td className="py-3">
                        <Badge className={getStateColor(order.state)}>
                          {order.state}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {orders.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No purchase orders found
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
