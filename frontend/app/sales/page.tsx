'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { DollarSign, Search, ShoppingCart } from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function SalesPage() {
  const [search, setSearch] = useState('')
  const [stateFilter, setStateFilter] = useState('all')

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['sales-stats'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/sales/meta/stats`)
      return res.json()
    }
  })

  const { data: response, isLoading } = useQuery({
    queryKey: ['sales', stateFilter, search],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('limit', '100')
      if (stateFilter !== 'all') params.append('state', stateFilter)
      if (search) params.append('search', search)
      
      const res = await fetch(`${API_URL}/api/sales?${params}`)
      return res.json()
    }
  })

  const orders = response?.data || []

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <ShoppingCart className="w-8 h-8 text-[#714B67]" />
          Sales Orders
        </h1>
        <p className="text-gray-500 mt-1">Manage sales and quotations</p>
      </div>

      {/* Stats */}
      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setStateFilter('all')}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Total Orders</p>
              <p className="text-2xl font-bold text-[#714B67]">{stats.total_orders}</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setStateFilter('sale')}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Confirmed</p>
              <p className="text-2xl font-bold text-green-600">{stats.confirmed_orders}</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setStateFilter('draft')}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Draft</p>
              <p className="text-2xl font-bold text-orange-600">{stats.draft_orders}</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setStateFilter('all')}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Total Revenue</p>
              <p className="text-2xl font-bold text-[#714B67]">
                ${(stats.total_revenue / 1000000).toFixed(2)}M
              </p>
            </CardContent>
          </Card>
          <Link href="/partners">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-500">Customers</p>
                <p className="text-2xl font-bold text-[#714B67]">{stats.unique_customers}</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search orders..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={stateFilter} onValueChange={setStateFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by state" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All States</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="sale">Sales Order</SelectItem>
                <SelectItem value="cancel">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order: any) => (
            <Link key={order.id} href={`/sales/${order.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{order.name}</h3>
                        <Badge
                          variant={order.state === 'sale' ? 'default' : 'secondary'}
                          className={order.state === 'sale' ? 'bg-green-600' : ''}
                        >
                          {order.state}
                        </Badge>
                        {order.invoice_status && (
                          <Badge variant="outline" className={
                            order.invoice_status === 'invoiced' ? 'bg-blue-50 text-blue-700' :
                            order.invoice_status === 'to invoice' ? 'bg-orange-50 text-orange-700' :
                            'bg-gray-50 text-gray-700'
                          }>
                            {order.invoice_status}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{order.partner_name}</p>
                      {order.user_name && (
                        <p className="text-xs text-gray-500 mt-1">Salesperson: {order.user_name}</p>
                      )}
                      {order.opportunity_name && (
                        <p className="text-xs text-gray-500">From: {order.opportunity_name}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      {order.date_order && (
                        <div className="text-center">
                          <p className="text-gray-500">Date</p>
                          <p className="font-medium">{format(new Date(order.date_order), 'MMM d, yyyy')}</p>
                        </div>
                      )}
                      <div className="text-right">
                        <p className="text-xs text-gray-500 mb-1">
                          Untaxed: ${order.amount_untaxed?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                        {order.amount_tax > 0 && (
                          <p className="text-xs text-gray-500 mb-1">
                            Tax: ${order.amount_tax?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                        )}
                        <p className="text-xl font-bold text-[#714B67]">
                          ${order.amount_total?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {!isLoading && orders.length === 0 && (
        <Card className="p-12 text-center">
          <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 text-lg">No sales orders found</p>
        </Card>
      )}
    </div>
  )
}
