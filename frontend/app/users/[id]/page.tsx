'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { ArchivedBadge } from '@/components/ui/archived-badge'
import {
  ArrowLeft, UserCheck, Mail, User, Building, Calendar
} from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function UserDetailPage() {
  const params = useParams()
  const id = params?.id

  const { data: user, isLoading, error } = useQuery({
    queryKey: ['user', id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/users/${id}`)
      if (!res.ok) throw new Error('Failed to fetch user')
      return res.json()
    },
    enabled: !!id
  })

  if (isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <Skeleton className="h-48 w-full mb-6" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">User not found</p>
        <Link href="/users">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Users
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <Link href="/users">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Users
        </Button>
      </Link>

      {/* User Header */}
      <Card className="relative">
        <ArchivedBadge active={user.active} variant="corner" />
        <CardContent className="pt-6">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-20 h-20 rounded-full bg-[#714B67] text-white flex items-center justify-center text-3xl font-bold">
              {user.name?.charAt(0)}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{user.name}</h1>
              <div className="flex flex-wrap gap-2">
                {user.active ? (
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                ) : (
                  <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                )}
                {user.employee_name && (
                  <Badge variant="outline">
                    Linked to Employee: {user.employee_name}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Login Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <UserCheck className="h-5 w-5" />
            Login Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {user.login && (
            <div className="flex items-center gap-2 text-gray-700">
              <User className="h-4 w-4 text-[#714B67]" />
              <span className="font-medium">Login:</span>
              <span className="font-mono bg-gray-100 px-2 py-1 rounded">{user.login}</span>
            </div>
          )}
          {user.email && (
            <div className="flex items-center gap-2 text-gray-700">
              <Mail className="h-4 w-4 text-[#714B67]" />
              <span className="font-medium">Email:</span>
              <a
                href={`mailto:${user.email}`}
                className="text-[#714B67] hover:underline"
              >
                {user.email}
              </a>
            </div>
          )}
          {user.create_date && (
            <div className="flex items-center gap-2 text-gray-700">
              <Calendar className="h-4 w-4 text-[#714B67]" />
              <span className="font-medium">Created:</span>
              <span>{format(new Date(user.create_date), 'MMM d, yyyy')}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Partner & Employee Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Building className="h-5 w-5" />
            Related Records
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {user.partner_id && (
            <div className="flex items-center gap-2 text-gray-700">
              <span className="font-medium">Partner ID:</span>
              <span>{user.partner_id}</span>
            </div>
          )}
          {user.employee_name ? (
            <div className="flex items-center gap-2 text-gray-700">
              <span className="font-medium">Linked Employee:</span>
              <Link
                href={`/employees/${user.employee_id}`}
                className="text-[#714B67] hover:underline"
              >
                {user.employee_name}
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-gray-500">
              <span className="font-medium">Linked Employee:</span>
              <span>No employee linked</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Account Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Account Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="font-medium">Account Status</span>
              {user.active ? (
                <Badge className="bg-green-100 text-green-800">Active</Badge>
              ) : (
                <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
              )}
            </div>
            {user.create_date && (
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <span className="font-medium">Member Since</span>
                <span className="text-gray-700">
                  {format(new Date(user.create_date), 'MMMM d, yyyy')}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
