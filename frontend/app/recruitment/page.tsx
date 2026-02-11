'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Users, Briefcase, Mail, Phone, GraduationCap, DollarSign, Star, MapPin } from 'lucide-react'
import { ArchivedBadge } from '@/components/ui/archived-badge'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

const STAGE_COLORS: { [key: string]: string } = {
  'Initial Qualification': 'bg-blue-100 border-blue-300',
  'First Interview': 'bg-purple-100 border-purple-300',
  'Second Interview': 'bg-indigo-100 border-indigo-300',
  'Contract Proposal': 'bg-orange-100 border-orange-300',
  'Contract Signed': 'bg-green-100 border-green-300',
}

export default function RecruitmentPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['recruitment-stats'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/recruitment/stats`)
      return res.json()
    }
  })

  const { data: pipeline, isLoading } = useQuery({
    queryKey: ['recruitment-pipeline'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/recruitment/pipeline`)
      return res.json()
    }
  })

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="w-8 h-8 text-[#714B67]" />
          Recruitment
        </h1>
        <p className="text-gray-500 mt-1">Manage job applications and hiring pipeline</p>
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
            onClick={() => {
              const pipeline = document.getElementById('recruitment-pipeline')
              pipeline?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Total Applicants</p>
              <p className="text-2xl font-bold text-[#714B67]">{stats.total_applicants}</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              const pipeline = document.getElementById('recruitment-pipeline')
              pipeline?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Active</p>
              <p className="text-2xl font-bold text-green-600">{stats.active_applicants}</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              const pipeline = document.getElementById('recruitment-pipeline')
              pipeline?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Open Positions</p>
              <p className="text-2xl font-bold text-blue-600">{stats.positions}</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              const pipeline = document.getElementById('recruitment-pipeline')
              pipeline?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Pipeline Stages</p>
              <p className="text-2xl font-bold text-[#714B67]">{stats.total_stages}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Kanban Pipeline */}
      {isLoading ? (
        <div id="recruitment-pipeline" className="flex gap-4 overflow-x-auto pb-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-80">
              <Skeleton className="h-96" />
            </div>
          ))}
        </div>
      ) : pipeline ? (
        <div id="recruitment-pipeline" className="flex gap-4 overflow-x-auto pb-4">
          {Object.entries(pipeline).map(([stageName, data]: [string, any]) => {
            const stage = data.stage
            const applicants = data.applicants

            return (
              <div key={stage.id} className="flex-shrink-0 w-80">
                <Card className={`${STAGE_COLORS[stageName] || 'bg-gray-100 border-gray-300'} border-2`}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center justify-between">
                      <span>{stageName}</span>
                      <Badge variant="secondary">{applicants.length}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                    {applicants.map((applicant: any) => (
                      <Link key={applicant.id} href={`/recruitment/${applicant.id}`}>
                        <Card className="bg-white hover:shadow-md transition-shadow cursor-pointer relative">
                          <ArchivedBadge active={applicant.active} variant="corner" />
                          <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-semibold text-gray-900 flex-1">{applicant.partner_name}</h4>
                            {applicant.priority > 0 && (
                              <Badge variant="outline" className="ml-2 bg-orange-50 text-orange-700">
                                <Star className="h-3 w-3 mr-1 fill-current" />
                                {applicant.priority}
                              </Badge>
                            )}
                          </div>

                          {applicant.job_name && (
                            <div className="flex items-center gap-1 text-sm text-gray-600 mb-2">
                              <Briefcase className="h-3 w-3" />
                              <span className="truncate">{applicant.job_name}</span>
                            </div>
                          )}

                          <div className="space-y-1 text-xs text-gray-500">
                            {applicant.email_from && (
                              <div className="flex items-center gap-1 truncate">
                                <Mail className="h-3 w-3 flex-shrink-0" />
                                <span className="truncate">{applicant.email_from}</span>
                              </div>
                            )}
                            {applicant.partner_phone && (
                              <div className="flex items-center gap-1">
                                <Phone className="h-3 w-3 flex-shrink-0" />
                                <span>{applicant.partner_phone}</span>
                              </div>
                            )}
                            {applicant.type_id && (
                              <div className="flex items-center gap-1">
                                <GraduationCap className="h-3 w-3 flex-shrink-0" />
                                <span>Degree: {applicant.type_id}</span>
                              </div>
                            )}
                          </div>

                          <div className="mt-3 pt-3 border-t flex justify-between items-center text-xs">
                            {applicant.salary_proposed && applicant.salary_expected ? (
                              <div className="flex items-center gap-1 text-green-600 font-medium">
                                <DollarSign className="h-3 w-3" />
                                <span>${applicant.salary_proposed.toLocaleString()} / ${applicant.salary_expected.toLocaleString()}</span>
                              </div>
                            ) : applicant.salary_expected ? (
                              <div className="flex items-center gap-1 text-gray-600">
                                <DollarSign className="h-3 w-3" />
                                <span>${applicant.salary_expected.toLocaleString()}</span>
                              </div>
                            ) : (
                              <div></div>
                            )}
                            {applicant.create_date && (
                              <span className="text-gray-400">
                                {format(new Date(applicant.create_date), 'MMM d')}
                              </span>
                            )}
                          </div>

                          {applicant.recruiter_name && (
                            <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {applicant.recruiter_name}
                            </div>
                          )}

                          {applicant.source_id && (
                            <div className="mt-1">
                              <Badge variant="outline" className="text-xs">
                                Source: {applicant.source_id}
                              </Badge>
                            </div>
                          )}
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </CardContent>
                </Card>
              </div>
            )
          })}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 text-lg">No recruitment data available</p>
        </Card>
      )}
    </div>
  )
}
