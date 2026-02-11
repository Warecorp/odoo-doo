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
  ArrowLeft, Users, Briefcase, Mail, Phone, MapPin, Calendar,
  DollarSign, Star, User, Building, GraduationCap, Globe
} from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function ApplicantDetailPage() {
  const params = useParams()
  const id = params?.id

  const { data: applicant, isLoading, error } = useQuery({
    queryKey: ['applicant', id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/recruitment/applicants/${id}`)
      if (!res.ok) throw new Error('Failed to fetch applicant')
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

  if (error || !applicant) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Applicant not found</p>
        <Link href="/recruitment">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Recruitment
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <Link href="/recruitment">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Recruitment
        </Button>
      </Link>

      {/* Applicant Header */}
      <Card className="relative">
        <ArchivedBadge active={applicant.active} variant="corner" />
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-16 h-16 rounded-full bg-[#714B67] text-white flex items-center justify-center text-2xl font-bold">
                  {applicant.partner_name?.charAt(0)}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{applicant.partner_name}</h1>
                  {applicant.job_name && (
                    <p className="text-lg text-gray-600 flex items-center gap-2 mt-1">
                      <Briefcase className="h-5 w-5" />
                      {applicant.job_name}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                {applicant.stage_name && (
                  <Badge variant="secondary" className="text-sm">
                    {applicant.stage_name}
                  </Badge>
                )}
                {applicant.priority > 0 && (
                  <Badge variant="outline" className="bg-orange-50 text-orange-700">
                    <Star className="h-3 w-3 mr-1 fill-current" />
                    Priority {applicant.priority}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {applicant.name && applicant.name !== applicant.partner_name && (
            <div className="mt-4 text-gray-600">
              <p className="text-sm font-medium text-gray-500">Application Name:</p>
              <p>{applicant.name}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="h-5 w-5" />
            Contact Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(applicant.email || applicant.email_normalized) && (
            <div className="flex items-center gap-2 text-gray-700">
              <Mail className="h-4 w-4 text-[#714B67]" />
              <span className="font-medium">Email:</span>
              <a
                href={`mailto:${applicant.email || applicant.email_normalized}`}
                className="text-[#714B67] hover:underline"
              >
                {applicant.email || applicant.email_normalized}
              </a>
            </div>
          )}
          {(applicant.phone || applicant.phone_sanitized) && (
            <div className="flex items-center gap-2 text-gray-700">
              <Phone className="h-4 w-4 text-[#714B67]" />
              <span className="font-medium">Phone:</span>
              <a
                href={`tel:${applicant.phone || applicant.phone_sanitized}`}
                className="text-[#714B67] hover:underline"
              >
                {applicant.phone || applicant.phone_sanitized}
              </a>
            </div>
          )}
          {!applicant.email && !applicant.email_normalized && !applicant.phone && !applicant.phone_sanitized && (
            <p className="text-gray-500 text-sm">No contact information available</p>
          )}
        </CardContent>
      </Card>

      {/* Job & Compensation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Briefcase className="h-5 w-5" />
              Position Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {applicant.job_name && (
              <div className="flex items-center gap-2 text-gray-700">
                <Briefcase className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Position:</span>
                <span>{applicant.job_name}</span>
              </div>
            )}
            {applicant.degree_id && (
              <div className="flex items-center gap-2 text-gray-700">
                <GraduationCap className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Degree ID:</span>
                <span>{applicant.degree_id}</span>
              </div>
            )}
            {applicant.availability && (
              <div className="flex items-center gap-2 text-gray-700">
                <Calendar className="h-4 w-4 text-[#714B67]" />
                <span className="font-medium">Availability:</span>
                <span>{format(new Date(applicant.availability), 'MMM d, yyyy')}</span>
              </div>
            )}
            {!applicant.job_name && !applicant.degree_id && !applicant.availability && (
              <p className="text-gray-500 text-sm">No position details available</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <DollarSign className="h-5 w-5" />
              Compensation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {applicant.salary_expected && (
              <div>
                <p className="text-sm text-gray-500 mb-1">Expected Salary</p>
                <p className="text-2xl font-bold text-[#714B67]">
                  ${applicant.salary_expected.toLocaleString()}
                </p>
              </div>
            )}
            {applicant.salary_proposed && (
              <div>
                <p className="text-sm text-gray-500 mb-1">Proposed Salary</p>
                <p className="text-2xl font-bold text-green-600">
                  ${applicant.salary_proposed.toLocaleString()}
                </p>
              </div>
            )}
            {!applicant.salary_expected && !applicant.salary_proposed && (
              <p className="text-gray-500 text-sm">No salary information available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recruitment Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5" />
            Recruitment Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {applicant.recruiter_name && (
            <div className="flex items-center gap-2 text-gray-700">
              <User className="h-4 w-4 text-[#714B67]" />
              <span className="font-medium">Recruiter:</span>
              <span>{applicant.recruiter_name}</span>
            </div>
          )}
          {applicant.create_date && (
            <div className="flex items-center gap-2 text-gray-700">
              <Calendar className="h-4 w-4 text-[#714B67]" />
              <span className="font-medium">Application Date:</span>
              <span>{format(new Date(applicant.create_date), 'MMM d, yyyy')}</span>
            </div>
          )}
          {applicant.date_last_stage_update && (
            <div className="flex items-center gap-2 text-gray-700">
              <Calendar className="h-4 w-4 text-[#714B67]" />
              <span className="font-medium">Last Stage Update:</span>
              <span>{format(new Date(applicant.date_last_stage_update), 'MMM d, yyyy')}</span>
            </div>
          )}
          {applicant.source_id && (
            <div className="flex items-center gap-2 text-gray-700">
              <span className="font-medium">Source ID:</span>
              <Badge variant="outline">{applicant.source_id}</Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
