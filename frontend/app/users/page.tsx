'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { UserCheck, Users, UserX, Mail } from 'lucide-react'
import { ArchivedBadge } from '@/components/ui/archived-badge'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function UsersPage() {
  const [activeFilter, setActiveFilter] = useState('all')

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['users-stats'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/users/stats`)
      return res.json()
    }
  })

  const { data: usersResponse, isLoading: usersLoading } = useQuery({
    queryKey: ['users', activeFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('limit', '200')
      if (activeFilter !== 'all') params.append('active', activeFilter)

      const res = await fetch(`${API_URL}/api/users?${params}`)
      return res.json()
    }
  })

  const users = usersResponse?.data || []

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <UserCheck className="w-8 h-8 text-[#714B67]" />
          Users
        </h1>
        <p className="text-gray-500 mt-1">Manage system users and access</p>
      </div>

      {/* Stats */}
      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setActiveFilter('all')}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Users</p>
                  <p className="text-2xl font-bold text-[#714B67]">{stats.total_users}</p>
                </div>
                <Users className="w-8 h-8 text-[#714B67]" />
              </div>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setActiveFilter('true')}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Active Users</p>
                  <p className="text-2xl font-bold text-green-600">{stats.active_users}</p>
                </div>
                <UserCheck className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setActiveFilter('false')}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Inactive Users</p>
                  <p className="text-2xl font-bold text-gray-600">{stats.inactive_users}</p>
                </div>
                <UserX className="w-8 h-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle>User List</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Select value={activeFilter} onValueChange={setActiveFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="true">Active Only</SelectItem>
                <SelectItem value="false">Inactive Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {usersLoading ? (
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
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Login</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Employee</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user: any) => (
                    <tr key={user.id} className="border-b hover:bg-gray-50 cursor-pointer" onClick={() => window.location.href = `/users/${user.id}`}>
                      <td className="py-3">
                        <Link
                          href={`/users/${user.id}`}
                          className="font-medium text-[#714B67] hover:underline flex items-center gap-2"
                        >
                          {user.name}
                          <ArchivedBadge active={user.active} variant="inline" />
                        </Link>
                      </td>
                      <td className="py-3 text-sm text-gray-600">{user.login}</td>
                      <td className="py-3 text-sm">
                        {user.email ? (
                          <a
                            href={`mailto:${user.email}`}
                            className="text-[#714B67] hover:underline flex items-center gap-1"
                          >
                            <Mail className="w-4 h-4" />
                            {user.email}
                          </a>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 text-sm">
                        {user.employee_name ? (
                          <span className="text-gray-700">{user.employee_name}</span>
                        ) : (
                          <span className="text-gray-400">No employee linked</span>
                        )}
                      </td>
                      <td className="py-3">
                        {user.active ? (
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {users.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No users found
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
