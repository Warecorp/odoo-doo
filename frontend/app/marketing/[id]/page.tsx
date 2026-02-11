'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft, Mail, Send, Eye, MousePointerClick, AlertCircle,
  Calendar, User, Target, TrendingUp, Users
} from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function MailingDetailPage() {
  const params = useParams()
  const id = params?.id

  const { data: mailing, isLoading } = useQuery({
    queryKey: ['mailing', id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/marketing/mailings/${id}`)
      if (!res.ok) throw new Error('Failed to fetch mailing')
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

  if (!mailing) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Mailing not found</p>
        <Link href="/marketing">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Marketing
          </Button>
        </Link>
      </div>
    )
  }

  const openRate = mailing.total_sent > 0 ? (mailing.opened / mailing.total_sent * 100).toFixed(1) : 0
  const clickRate = mailing.total_sent > 0 ? (mailing.clicked / mailing.total_sent * 100).toFixed(1) : 0

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <Link href="/marketing">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Marketing
        </Button>
      </Link>

      {/* Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <Mail className="h-8 w-8 text-[#714B67]" />
                <h1 className="text-3xl font-bold text-gray-900">{mailing.subject}</h1>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge
                  variant={mailing.state === 'done' ? 'default' : 'secondary'}
                  className={`text-base px-3 py-1 ${mailing.state === 'done' ? 'bg-green-600' : ''}`}
                >
                  {mailing.state}
                </Badge>
                {mailing.mailing_type && (
                  <Badge variant="outline" className="text-base px-3 py-1">
                    {mailing.mailing_type}
                  </Badge>
                )}
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-700">
                  <User className="h-4 w-4 text-[#714B67]" />
                  <span className="font-medium">From:</span>
                  <span>{mailing.email_from}</span>
                </div>
                {mailing.sent_date && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">Sent:</span>
                    <span>{format(new Date(mailing.sent_date), 'MMM d, yyyy h:mm a')}</span>
                  </div>
                )}
                {mailing.mailing_list_name && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Users className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">List:</span>
                    <span>{mailing.mailing_list_name}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-1">Total Sent</p>
              <p className="text-3xl font-bold text-[#714B67]">
                {mailing.total_sent.toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Sent</p>
                <p className="text-2xl font-bold">{mailing.total_sent}</p>
              </div>
              <Send className="h-8 w-8 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Opened</p>
                <p className="text-2xl font-bold">{mailing.opened}</p>
                <p className="text-xs text-green-600 font-medium">{openRate}%</p>
              </div>
              <Eye className="h-8 w-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Clicked</p>
                <p className="text-2xl font-bold">{mailing.clicked}</p>
                <p className="text-xs text-purple-600 font-medium">{clickRate}%</p>
              </div>
              <MousePointerClick className="h-8 w-8 text-purple-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Campaign Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Campaign Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {mailing.campaign_name && (
              <div>
                <p className="text-sm text-gray-500">Campaign</p>
                <p className="font-medium">{mailing.campaign_name}</p>
              </div>
            )}
            {mailing.source_name && (
              <div>
                <p className="text-sm text-gray-500">Source</p>
                <p className="font-medium">{mailing.source_name}</p>
              </div>
            )}
            {mailing.medium_name && (
              <div>
                <p className="text-sm text-gray-500">Medium</p>
                <p className="font-medium">{mailing.medium_name}</p>
              </div>
            )}
            {mailing.schedule_date && (
              <div>
                <p className="text-sm text-gray-500">Scheduled</p>
                <p className="font-medium">
                  {format(new Date(mailing.schedule_date), 'MMM d, yyyy h:mm a')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600">Open Rate</span>
                <span className="text-sm font-semibold">{openRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${openRate}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600">Click Rate</span>
                <span className="text-sm font-semibold">{clickRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${clickRate}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recipients - Only show if we have contact data */}
      {mailing.recipients && mailing.recipients.length > 0 && mailing.recipients.some((r: any) => r.contact_name || r.email) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Recent Recipients ({mailing.recipients.filter((r: any) => r.contact_name || r.email).length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b">
                  <tr className="text-left text-sm text-gray-500">
                    <th className="pb-3 font-medium">Contact</th>
                    <th className="pb-3 font-medium">Email</th>
                    <th className="pb-3 font-medium text-center">Opened</th>
                    <th className="pb-3 font-medium text-center">Clicked</th>
                  </tr>
                </thead>
                <tbody>
                  {mailing.recipients.filter((r: any) => r.contact_name || r.email).slice(0, 50).map((recipient: any) => (
                    <tr key={recipient.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3">
                        <span className="font-medium text-gray-900">
                          {recipient.contact_name || 'Unknown'}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="text-sm text-gray-600">{recipient.email || '-'}</span>
                      </td>
                      <td className="py-3 text-center">
                        {recipient.open_datetime ? (
                          <Eye className="h-4 w-4 text-green-500 mx-auto" />
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                      <td className="py-3 text-center">
                        {recipient.click_datetime ? (
                          <MousePointerClick className="h-4 w-4 text-purple-500 mx-auto" />
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Show message if no recipient contact data */}
      {mailing.total_sent > 0 && (!mailing.recipients || mailing.recipients.length === 0 || !mailing.recipients.some((r: any) => r.contact_name || r.email)) && (
        <Card>
          <CardContent className="py-8 text-center">
            <Users className="h-12 w-12 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-600 font-medium mb-1">Recipient Details Not Available</p>
            <p className="text-sm text-gray-500">
              Delivery statistics are shown above, but individual recipient data is not linked in this dataset.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
