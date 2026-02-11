'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Mail, Send, Eye, MousePointerClick, List, Users, TrendingUp } from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function MarketingPage() {
  const [activeTab, setActiveTab] = useState('mailings')

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['marketing-stats'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/marketing/stats`)
      return res.json()
    }
  })

  const { data: mailingsResponse, isLoading: mailingsLoading } = useQuery({
    queryKey: ['mailings'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/marketing/mailings?limit=50`)
      return res.json()
    }
  })

  const { data: listsResponse, isLoading: listsLoading } = useQuery({
    queryKey: ['mailing-lists'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/marketing/lists?limit=50`)
      return res.json()
    }
  })

  const mailings = mailingsResponse?.data || []
  const lists = listsResponse?.data || []

  const calculateRate = (count: number, total: number) => {
    if (!total) return 0
    return ((count / total) * 100).toFixed(1)
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Mail className="w-8 h-8 text-[#714B67]" />
          Email Marketing
        </h1>
        <p className="text-gray-500 mt-1">Manage campaigns and mailing lists</p>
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
                  <p className="text-sm text-gray-500">Campaigns</p>
                  <p className="text-2xl font-bold text-[#714B67]">{stats.total_mailings}</p>
                </div>
                <Mail className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Sent</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.total_sent.toLocaleString()}</p>
                </div>
                <Send className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Open Rate</p>
                  <p className="text-2xl font-bold text-green-600">
                    {calculateRate(stats.total_opened, stats.total_sent)}%
                  </p>
                </div>
                <Eye className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Click Rate</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {calculateRate(stats.total_clicked, stats.total_sent)}%
                  </p>
                </div>
                <MousePointerClick className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="mailings">Campaigns</TabsTrigger>
          <TabsTrigger value="lists">Mailing Lists</TabsTrigger>
        </TabsList>

        <TabsContent value="mailings" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Email Campaigns
              </CardTitle>
            </CardHeader>
            <CardContent>
              {mailingsLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
              ) : mailings.length === 0 ? (
                <div className="text-center py-12">
                  <Mail className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">No campaigns found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {mailings.map((mailing: any) => (
                    <Link key={mailing.id} href={`/marketing/${mailing.id}`}>
                      <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-gray-900">{mailing.subject || mailing.name}</h3>
                            <Badge variant={mailing.state === 'done' ? 'default' : 'secondary'}>
                              {mailing.state}
                            </Badge>
                          </div>
                          {mailing.mailing_list_name && (
                            <p className="text-sm text-gray-600 mb-1">
                              List: {mailing.mailing_list_name}
                            </p>
                          )}
                          {mailing.create_date && (
                            <p className="text-xs text-gray-500">
                              Created: {format(new Date(mailing.create_date), 'MMM d, yyyy')}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Delivery Stats */}
                      {mailing.total_sent > 0 && (
                        <div className="grid grid-cols-3 gap-4 pt-3 border-t">
                          <div>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                              <Send className="h-3 w-3" />
                              Sent
                            </p>
                            <p className="font-bold text-[#714B67]">{mailing.total_sent.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              Opened
                            </p>
                            <p className="font-bold text-green-600">
                              {mailing.opened.toLocaleString()}
                              <span className="text-sm text-gray-500 ml-1">
                                ({calculateRate(mailing.opened, mailing.total_sent)}%)
                              </span>
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                              <MousePointerClick className="h-3 w-3" />
                              Clicked
                            </p>
                            <p className="font-bold text-orange-600">
                              {mailing.clicked.toLocaleString()}
                              <span className="text-sm text-gray-500 ml-1">
                                ({calculateRate(mailing.clicked, mailing.total_sent)}%)
                              </span>
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lists" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <List className="h-5 w-5" />
                Mailing Lists
              </CardTitle>
            </CardHeader>
            <CardContent>
              {listsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...Array(6)].map((_, i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : lists.length === 0 ? (
                <div className="text-center py-12">
                  <List className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">No mailing lists found</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {lists.map((list: any) => (
                    <Card key={list.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <Users className="h-6 w-6 text-[#714B67]" />
                          <Badge variant="secondary">{list.contact_count || 0}</Badge>
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-2">{list.name}</h3>
                        <p className="text-sm text-gray-600">
                          {list.contact_count || 0} contact{list.contact_count !== 1 ? 's' : ''}
                        </p>
                        {list.create_date && (
                          <p className="text-xs text-gray-500 mt-2">
                            Created: {format(new Date(list.create_date), 'MMM d, yyyy')}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
