'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Search, Building2, User, Mail, Phone, Globe } from 'lucide-react'
import { ArchivedBadge } from '@/components/ui/archived-badge'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface Partner {
  id: number
  name: string
  email: string | null
  phone: string | null
  mobile: string | null
  is_company: number
  active: number
  company_name: string | null
  country_name: string | null
  image_128: string | null
  website: string | null
  city: string | null
}

interface Stats {
  total_partners: number
  total_companies: number
  total_contacts: number
  with_email: number
  with_phone: number
  countries: number
}

export default function ContactsPage() {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'companies' | 'contacts'>('all')
  const [showArchived, setShowArchived] = useState(false)

  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ['partners-stats'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/partners/meta/stats`)
      return res.json()
    }
  })

  const { data: partners = [], isLoading } = useQuery<Partner[]>({
    queryKey: ['partners', search, filterType, showArchived],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (filterType === 'companies') params.append('is_company', '1')
      if (filterType === 'contacts') params.append('is_company', '0')
      if (showArchived) params.append('active', '0')
      params.append('limit', '100')
      
      const res = await fetch(`${API_URL}/api/partners?${params}`)
      return res.json()
    }
  })

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Contacts</h1>
          <p className="text-gray-500 mt-1">Company phone book and partners</p>
        </div>
      </div>

      {/* Stats */}
      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-20" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#714B67]">{stats.total_partners}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Companies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#714B67]">{stats.total_companies}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Contacts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#714B67]">{stats.total_contacts}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">With Email</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#714B67]">{stats.with_email}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">With Phone</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#714B67]">{stats.with_phone}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Countries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#714B67]">{stats.countries}</div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name, email, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterType === 'all' ? 'default' : 'outline'}
                onClick={() => setFilterType('all')}
                className={filterType === 'all' ? 'bg-[#714B67] hover:bg-[#5a3c52]' : ''}
              >
                All
              </Button>
              <Button
                variant={filterType === 'companies' ? 'default' : 'outline'}
                onClick={() => setFilterType('companies')}
                className={filterType === 'companies' ? 'bg-[#714B67] hover:bg-[#5a3c52]' : ''}
              >
                <Building2 className="h-4 w-4 mr-2" />
                Companies
              </Button>
              <Button
                variant={filterType === 'contacts' ? 'default' : 'outline'}
                onClick={() => setFilterType('contacts')}
                className={filterType === 'contacts' ? 'bg-[#714B67] hover:bg-[#5a3c52]' : ''}
              >
                <User className="h-4 w-4 mr-2" />
                Contacts
              </Button>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowArchived(!showArchived)}
            >
              {showArchived ? 'Show Active' : 'Show Archived'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Contacts List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(9)].map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <Skeleton className="h-16 w-16 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-40" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <>
          <div className="text-sm text-gray-500 mb-2">
            Showing {partners.length} contacts
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {partners.map((partner) => (
              <Card key={partner.id} className="hover:shadow-lg transition-shadow relative">
                <ArchivedBadge active={partner.active} variant="corner" />
                <CardContent className="pt-6">
                  <Link href={`/contacts/${partner.id}`}>
                    <div className="flex items-start gap-4">
                      {/* Avatar */}
                      <div className="relative flex-shrink-0">
                        {partner.image_128 ? (
                          <img
                            src={`${API_URL}/images/${partner.image_128}`}
                            alt={partner.name}
                            className="h-16 w-16 rounded-full object-cover border-2 border-[#714B67]"
                          />
                        ) : (
                          <div className="h-16 w-16 rounded-full bg-[#714B67] flex items-center justify-center text-white text-xl font-bold border-2 border-[#714B67]">
                            {partner.is_company ? (
                              <Building2 className="h-8 w-8" />
                            ) : (
                              partner.name?.charAt(0).toUpperCase()
                            )}
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900 truncate">{partner.name}</h3>
                          {partner.is_company === 1 && (
                            <Badge variant="secondary" className="flex-shrink-0">
                              <Building2 className="h-3 w-3 mr-1" />
                              Company
                            </Badge>
                          )}
                        </div>

                        {/* Company name for contacts */}
                        {partner.is_company === 0 && partner.company_name && (
                          <div className="text-xs text-gray-500 mb-1 truncate">
                            {partner.company_name}
                          </div>
                        )}

                        {/* Email */}
                        {partner.email && (
                          <div className="flex items-center text-sm text-gray-600 mb-1 truncate">
                            <Mail className="h-3 w-3 mr-2 flex-shrink-0 text-[#714B67]" />
                            <span className="truncate">{partner.email}</span>
                          </div>
                        )}

                        {/* Phone */}
                        {(partner.phone || partner.mobile) && (
                          <div className="flex items-center text-sm text-gray-600 mb-1">
                            <Phone className="h-3 w-3 mr-2 flex-shrink-0 text-[#714B67]" />
                            {partner.mobile || partner.phone}
                          </div>
                        )}

                        {/* Website */}
                        {partner.website && (
                          <div className="flex items-center text-sm text-gray-600 mb-1 truncate">
                            <Globe className="h-3 w-3 mr-2 flex-shrink-0 text-[#714B67]" />
                            <span className="truncate">{partner.website}</span>
                          </div>
                        )}

                        {/* Location */}
                        {(partner.city || partner.country_name) && (
                          <div className="text-xs text-gray-500 mt-2">
                            {[partner.city, partner.country_name].filter(Boolean).join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          {partners.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <User className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">No contacts found</p>
                <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filters</p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
