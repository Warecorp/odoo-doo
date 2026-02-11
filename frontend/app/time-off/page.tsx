'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CalendarDays, CheckCircle, Clock, XCircle, Calendar as CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
import Link from 'next/link'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

// Dynamically import FullCalendar to avoid SSR issues
const FullCalendar = dynamic(() => import('@fullcalendar/react'), { ssr: false })
const dayGridPlugin = dynamic(() => import('@fullcalendar/daygrid'), { ssr: false })
const interactionPlugin = dynamic(() => import('@fullcalendar/interaction'), { ssr: false })

export default function TimeOffPage() {
  const [stateFilter, setStateFilter] = useState('all')
  const [view, setView] = useState<'list' | 'calendar' | 'allocations'>('allocations')

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['timeoff-stats'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/timeoff/stats`)
      return res.json()
    }
  })

  const { data: leavesResponse, isLoading: leavesLoading } = useQuery({
    queryKey: ['leaves', stateFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('limit', '200')
      if (stateFilter !== 'all') params.append('state', stateFilter)

      const res = await fetch(`${API_URL}/api/timeoff?${params}`)
      return res.json()
    }
  })

  const { data: calendarEvents, isLoading: calendarLoading } = useQuery({
    queryKey: ['timeoff-calendar'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/timeoff/calendar`)
      return res.json()
    },
    enabled: view === 'calendar'
  })

  const { data: allocationsResponse, isLoading: allocationsLoading } = useQuery({
    queryKey: ['timeoff-allocations'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/timeoff/allocations?limit=200`)
      return res.json()
    },
    enabled: view === 'allocations'
  })

  const leaves = leavesResponse?.data || []
  const allocations = allocationsResponse?.data || []

  const getStateColor = (state: string) => {
    switch (state) {
      case 'validate': return 'bg-green-100 text-green-800'
      case 'confirm': return 'bg-yellow-100 text-yellow-800'
      case 'refuse': return 'bg-red-100 text-red-800'
      case 'draft': return 'bg-gray-100 text-gray-800'
      default: return 'bg-blue-100 text-blue-800'
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <CalendarDays className="w-8 h-8 text-[#714B67]" />
          Time Off
        </h1>
        <p className="text-gray-500 mt-1">Manage leave requests and allocations</p>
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
            onClick={() => setView('allocations')}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Allocations</p>
                  <p className="text-2xl font-bold text-[#714B67]">{stats.total_allocations || 0}</p>
                  <p className="text-xs text-gray-500 mt-1">{stats.employees_with_allocations || 0} employees</p>
                </div>
                <CalendarIcon className="w-8 h-8 text-[#714B67]" />
              </div>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              setView('list')
              setStateFilter('validate')
            }}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Approved Requests</p>
                  <p className="text-2xl font-bold text-green-600">{stats.approved || 0}</p>
                  <p className="text-xs text-gray-500 mt-1">{stats.total_days_taken || 0} days</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              setView('list')
              setStateFilter('confirm')
            }}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Pending Requests</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.pending || 0}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              setView('list')
              setStateFilter('all')
            }}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Requests</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.total_requests || 0}</p>
                </div>
                <CalendarIcon className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* View Toggle */}
      <Tabs value={view} onValueChange={(v) => setView(v as 'list' | 'calendar' | 'allocations')}>
        <TabsList>
          <TabsTrigger value="list">Leave Requests</TabsTrigger>
          <TabsTrigger value="allocations">Allocations (161)</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <Card>
            <CardHeader>
              <CardTitle>Leave Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <Select value={stateFilter} onValueChange={setStateFilter}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="validate">Approved</SelectItem>
                    <SelectItem value="confirm">Pending</SelectItem>
                    <SelectItem value="refuse">Rejected</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {leavesLoading ? (
                <div className="space-y-3">
                  {[...Array(8)].map((_, i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-left text-sm text-gray-500">
                        <th className="pb-3">Employee</th>
                        <th className="pb-3">Leave Type</th>
                        <th className="pb-3">From</th>
                        <th className="pb-3">To</th>
                        <th className="pb-3 text-center">Days</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaves.map((leave: any) => (
                        <tr key={leave.id} className="border-b hover:bg-gray-50">
                          <td className="py-3">
                            <Link
                              href={`/time-off/employee/${leave.employee_id}`}
                              className="font-medium text-[#714B67] hover:underline"
                            >
                              {leave.employee_name}
                            </Link>
                          </td>
                          <td className="py-3">
                            <Badge variant="outline" style={{
                              backgroundColor: leave.leave_type_color ? `hsl(${leave.leave_type_color * 360 / 12}, 70%, 95%)` : undefined
                            }}>
                              {leave.leave_type_name}
                            </Badge>
                          </td>
                          <td className="py-3 text-sm text-gray-600">
                            {leave.date_from ? format(new Date(leave.date_from), 'MMM d, yyyy') : '-'}
                          </td>
                          <td className="py-3 text-sm text-gray-600">
                            {leave.date_to ? format(new Date(leave.date_to), 'MMM d, yyyy') : '-'}
                          </td>
                          <td className="py-3 text-center font-medium">
                            {leave.number_of_days ? `${leave.number_of_days} days` : '-'}
                          </td>
                          <td className="py-3">
                            <Badge className={getStateColor(leave.state)}>
                              {leave.state}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {leaves.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No leave requests found
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar">
          <Card>
            <CardHeader>
              <CardTitle>Time Off Calendar</CardTitle>
            </CardHeader>
            <CardContent>
              {calendarLoading ? (
                <Skeleton className="h-[600px]" />
              ) : (
                <div className="calendar-container">
                  <FullCalendar
                    plugins={[dayGridPlugin, interactionPlugin]}
                    initialView="dayGridMonth"
                    events={calendarEvents || []}
                    headerToolbar={{
                      left: 'prev,next today',
                      center: 'title',
                      right: 'dayGridMonth,dayGridWeek'
                    }}
                    height="auto"
                    eventDisplay="block"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="allocations">
          <Card>
            <CardHeader>
              <CardTitle>Leave Allocations</CardTitle>
            </CardHeader>
            <CardContent>
              {allocationsLoading ? (
                <div className="space-y-3">
                  {[...Array(8)].map((_, i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-left text-sm text-gray-500">
                        <th className="pb-3">Employee</th>
                        <th className="pb-3">Leave Type</th>
                        <th className="pb-3">Valid From</th>
                        <th className="pb-3">Valid To</th>
                        <th className="pb-3 text-center">Days Allocated</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allocations.map((allocation: any) => (
                        <tr key={allocation.id} className="border-b hover:bg-gray-50">
                          <td className="py-3">
                            <Link
                              href={`/time-off/employee/${allocation.employee_id}`}
                              className="font-medium text-[#714B67] hover:underline"
                            >
                              {allocation.employee_name}
                            </Link>
                          </td>
                          <td className="py-3">
                            <Badge variant="outline">
                              {allocation.leave_type_name}
                            </Badge>
                          </td>
                          <td className="py-3 text-sm text-gray-600">
                            {allocation.date_from ? format(new Date(allocation.date_from), 'MMM d, yyyy') : '-'}
                          </td>
                          <td className="py-3 text-sm text-gray-600">
                            {allocation.date_to ? format(new Date(allocation.date_to), 'MMM d, yyyy') : '-'}
                          </td>
                          <td className="py-3 text-center font-medium text-[#714B67]">
                            {allocation.number_of_days} days
                          </td>
                          <td className="py-3">
                            <Badge className={getStateColor(allocation.state)}>
                              {allocation.state}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {allocations.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No allocations found
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
