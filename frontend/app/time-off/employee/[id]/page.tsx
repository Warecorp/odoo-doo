'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft, CalendarDays, User, CheckCircle, Clock, XCircle
} from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function EmployeeTimeOffPage() {
  const params = useParams()
  const id = params?.id

  const { data, isLoading, error } = useQuery({
    queryKey: ['employee-timeoff', id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/timeoff/employee/${id}`)
      if (!res.ok) throw new Error('Failed to fetch employee time off data')
      return res.json()
    },
    enabled: !!id
  })

  const getStateColor = (state: string) => {
    switch (state) {
      case 'validate': return 'bg-green-100 text-green-800'
      case 'confirm': return 'bg-yellow-100 text-yellow-800'
      case 'refuse': return 'bg-red-100 text-red-800'
      case 'draft': return 'bg-gray-100 text-gray-800'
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

  if (error || !data?.employee) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Employee not found</p>
        <Link href="/time-off">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Time Off
          </Button>
        </Link>
      </div>
    )
  }

  const { employee, allocations, leaves, summary } = data

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <Link href="/time-off">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Time Off
        </Button>
      </Link>

      {/* Employee Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#714B67] text-white flex items-center justify-center text-2xl font-bold">
              {employee.name?.charAt(0)}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{employee.name}</h1>
              <p className="text-gray-500">Time Off Overview</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary by Leave Type */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Leave Balance by Type</h2>
        {summary && summary.length > 0 ? (
          <div className="grid gap-4">
            {summary.map((item: any, index: number) => {
              const remaining = item.allocated_days - item.used_days
              const percentage = item.allocated_days > 0
                ? (item.used_days / item.allocated_days) * 100
                : 0

              return (
                <Card key={index}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor: item.color
                              ? `hsl(${item.color * 360 / 12}, 70%, 60%)`
                              : '#714B67'
                          }}
                        />
                        <h3 className="font-semibold text-gray-900">{item.leave_type_name}</h3>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">
                          {item.used_days} / {item.allocated_days} days used
                        </p>
                        <p className="text-lg font-bold text-[#714B67]">
                          {remaining} days remaining
                        </p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-[#714B67] h-2 rounded-full transition-all"
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-gray-500">No leave allocations found</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Leave Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            Leave Requests
          </CardTitle>
        </CardHeader>
        <CardContent>
          {leaves && leaves.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-gray-500">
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
                        <Badge variant="outline" style={{
                          backgroundColor: leave.leave_type_color
                            ? `hsl(${leave.leave_type_color * 360 / 12}, 70%, 95%)`
                            : undefined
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
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No leave requests found</p>
          )}
        </CardContent>
      </Card>

      {/* All Allocations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            All Allocations
          </CardTitle>
        </CardHeader>
        <CardContent>
          {allocations && allocations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-gray-500">
                    <th className="pb-3">Leave Type</th>
                    <th className="pb-3">Valid From</th>
                    <th className="pb-3">Valid To</th>
                    <th className="pb-3 text-center">Days</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((allocation: any) => (
                    <tr key={allocation.id} className="border-b hover:bg-gray-50">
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
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No allocations found</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
