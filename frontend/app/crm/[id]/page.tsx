'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft, Target, DollarSign, User, Mail, Phone,
  Calendar, TrendingUp, Tag, Users, BarChart, Globe
} from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

const PRIORITY_COLORS = {
  0: 'bg-gray-100 text-gray-700',
  1: 'bg-blue-100 text-blue-700',
  2: 'bg-yellow-100 text-yellow-700',
  3: 'bg-red-100 text-red-700',
}

export default function CRMLeadDetailPage() {
  const params = useParams()
  const id = params?.id

  const { data: lead, isLoading } = useQuery({
    queryKey: ['crm-lead', id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/crm/leads/${id}`)
      if (!res.ok) throw new Error('Failed to fetch lead')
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

  if (!lead) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Lead not found</p>
        <Link href="/crm">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Pipeline
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <Link href="/crm">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Pipeline
        </Button>
      </Link>

      {/* Lead Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Target className="h-8 w-8 text-[#714B67]" />
                <h1 className="text-3xl font-bold text-gray-900">{lead.name}</h1>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {lead.stage_name && (
                  <Badge variant="secondary">{lead.stage_name}</Badge>
                )}
                {lead.type && (
                  <Badge variant="outline" className="capitalize">
                    {lead.type}
                  </Badge>
                )}
                {lead.priority !== undefined && (
                  <Badge className={(PRIORITY_COLORS as any)[lead.priority]}>
                    Priority {lead.priority}
                  </Badge>
                )}
                {lead.probability !== undefined && (
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {lead.probability}% Win Probability
                  </Badge>
                )}
                {!lead.active && (
                  <Badge variant="outline" className="bg-gray-100">Archived</Badge>
                )}
              </div>
              {lead.description && (
                <div
                  className="text-gray-600 prose prose-sm max-w-none mb-4"
                  dangerouslySetInnerHTML={{ __html: lead.description }}
                />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Expected Revenue</p>
                <p className="text-2xl font-bold text-[#714B67]">
                  ${(lead.expected_revenue || 0).toLocaleString()}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-gray-300" />
            </div>
          </CardContent>
        </Card>
        {lead.recurring_revenue && lead.recurring_revenue > 0 && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Monthly Recurring</p>
                  <p className="text-2xl font-bold text-green-600">
                    ${(lead.recurring_revenue || 0).toLocaleString()}/mo
                  </p>
                </div>
                <BarChart className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
        )}
        {lead.day_open !== undefined && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Days Open</p>
                  <p className="text-2xl font-bold text-blue-600">{lead.day_open}</p>
                </div>
                <Calendar className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Contact & Assignment Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="h-5 w-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {lead.partner_name && (
              <div className="flex items-center gap-2 text-gray-700">
                <User className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Company:</span>
                <span>{lead.partner_name}</span>
              </div>
            )}
            {lead.contact_name && (
              <div className="flex items-center gap-2 text-gray-700">
                <User className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Contact:</span>
                <span>{lead.contact_name}</span>
              </div>
            )}
            {(lead.email_from || lead.partner_email) && (
              <div className="flex items-center gap-2 text-gray-700">
                <Mail className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Email:</span>
                <a
                  href={`mailto:${lead.email_from || lead.partner_email}`}
                  className="text-[#714B67] hover:underline"
                >
                  {lead.email_from || lead.partner_email}
                </a>
              </div>
            )}
            {(lead.phone || lead.partner_phone) && (
              <div className="flex items-center gap-2 text-gray-700">
                <Phone className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Phone:</span>
                <a
                  href={`tel:${lead.phone || lead.partner_phone}`}
                  className="text-[#714B67] hover:underline"
                >
                  {lead.phone || lead.partner_phone}
                </a>
              </div>
            )}
            {lead.website && (
              <div className="flex items-center gap-2 text-gray-700">
                <Globe className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Website:</span>
                <a
                  href={lead.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#714B67] hover:underline"
                >
                  {lead.website}
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5" />
              Team & Assignment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {lead.user_name && (
              <div className="flex items-center gap-2 text-gray-700">
                <User className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Salesperson:</span>
                <span>{lead.user_name}</span>
              </div>
            )}
            {lead.team_name && (
              <div className="flex items-center gap-2 text-gray-700">
                <Users className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Sales Team:</span>
                <span>{lead.team_name}</span>
              </div>
            )}
            {lead.date_open && (
              <div className="flex items-center gap-2 text-gray-700">
                <Calendar className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Opened:</span>
                <span>{format(new Date(lead.date_open), 'MMM d, yyyy')}</span>
              </div>
            )}
            {lead.date_deadline && (
              <div className="flex items-center gap-2 text-gray-700">
                <Calendar className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Expected Closing:</span>
                <span>{format(new Date(lead.date_deadline), 'MMM d, yyyy')}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Marketing Info */}
      {(lead.campaign_name || lead.source_name || lead.medium_name) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart className="h-5 w-5" />
              Marketing Attribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {lead.campaign_name && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Campaign</p>
                  <Badge variant="outline">{lead.campaign_name}</Badge>
                </div>
              )}
              {lead.source_name && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Source</p>
                  <Badge variant="outline">{lead.source_name}</Badge>
                </div>
              )}
              {lead.medium_name && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Medium</p>
                  <Badge variant="outline">{lead.medium_name}</Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tags */}
      {lead.tags && lead.tags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Tag className="h-5 w-5" />
              Tags
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {lead.tags.map((tag: any, index: number) => (
                <Badge key={index} variant="outline">
                  {tag.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
