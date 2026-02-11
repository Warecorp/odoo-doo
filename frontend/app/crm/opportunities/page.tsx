'use client'

import { Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Target } from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

const PRIORITY_COLORS = {
  0: 'bg-gray-100 text-gray-700',
  1: 'bg-blue-100 text-blue-700',
  2: 'bg-yellow-100 text-yellow-700',
  3: 'bg-red-100 text-red-700',
}

function OpportunitiesContent() {
  const searchParams = useSearchParams()
  const type = searchParams?.get('type') || 'opportunity'

  const { data: leadsResponse, isLoading } = useQuery({
    queryKey: ['crm-leads-list', type],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/crm/leads?type=${type}&limit=200`)
      if (!res.ok) throw new Error('Failed to fetch leads')
      return res.json()
    }
  })

  const leads = leadsResponse?.data || []

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Target className="w-8 h-8 text-[#714B67]" />
            {type === 'opportunity' ? 'Opportunities' : 'Leads'}
          </h1>
          <p className="text-gray-500 mt-1">
            {leads.length} {type === 'opportunity' ? 'opportunities' : 'leads'}
          </p>
        </div>
        <Link href="/crm">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Pipeline
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(10)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {leads.map((lead: any) => (
            <Link key={lead.id} href={`/crm/${lead.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{lead.name}</h3>
                        <Badge variant="secondary">{lead.stage_name}</Badge>
                        {lead.priority !== undefined && lead.priority > 0 && (
                          <Badge className={(PRIORITY_COLORS as any)[lead.priority]}>
                            P{lead.priority}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{lead.partner_name}</p>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-right">
                        <p className="text-gray-500 text-xs">Expected Revenue</p>
                        <p className="font-bold text-[#714B67]">
                          ${(lead.expected_revenue || 0).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-500 text-xs">Win Probability</p>
                        <p className="font-medium">{lead.probability}%</p>
                      </div>
                      {lead.date_deadline && (
                        <div className="text-right">
                          <p className="text-gray-500 text-xs">Expected Close</p>
                          <p className="font-medium">
                            {format(new Date(lead.date_deadline), 'MMM d, yyyy')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {!isLoading && leads.length === 0 && (
        <Card className="p-12 text-center">
          <Target className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 text-lg">No {type === 'opportunity' ? 'opportunities' : 'leads'} found</p>
        </Card>
      )}
    </div>
  )
}

export default function OpportunitiesListPage() {
  return (
    <Suspense fallback={<div className="p-6"><Skeleton className="h-96" /></div>}>
      <OpportunitiesContent />
    </Suspense>
  )
}
