'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { 
  Mail, Phone, Globe, MapPin, Building2, User, 
  ArrowLeft, Users, Calendar
} from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface Contact {
  id: number
  name: string
  email: string | null
  phone: string | null
  mobile: string | null
  image_128: string | null
}

interface Partner {
  id: number
  name: string
  email: string | null
  phone: string | null
  mobile: string | null
  is_company: number
  company_name: string | null
  country_name: string | null
  state_name: string | null
  parent_id: number | null
  image_128: string | null
  website: string | null
  city: string | null
  street: string | null
  street2: string | null
  zip: string | null
  type: string
  create_date: string
  contacts?: Contact[]
}

export default function ContactDetailPage() {
  const params = useParams()
  const id = params?.id

  const { data: partner, isLoading } = useQuery<Partner>({
    queryKey: ['partner', id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/partners/${id}`)
      if (!res.ok) throw new Error('Failed to fetch partner')
      return res.json()
    },
    enabled: !!id
  })

  if (isLoading) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <Skeleton className="h-64 w-full mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    )
  }

  if (!partner) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Contact not found</p>
        <Link href="/contacts">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Contacts
          </Button>
        </Link>
      </div>
    )
  }

  const fullAddress = [
    partner.street,
    partner.street2,
    partner.city,
    partner.state_name,
    partner.zip,
    partner.country_name
  ].filter(Boolean).join(', ')

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Back Button */}
      <Link href="/contacts">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Contacts
        </Button>
      </Link>

      {/* Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {partner.image_128 ? (
                <img
                  src={`${API_URL}/images/${partner.image_128}`}
                  alt={partner.name}
                  className="h-24 w-24 rounded-full object-cover border-4 border-[#714B67]"
                />
              ) : (
                <div className="h-24 w-24 rounded-full bg-[#714B67] flex items-center justify-center text-white text-3xl font-bold border-4 border-[#714B67]">
                  {partner.is_company ? (
                    <Building2 className="h-12 w-12" />
                  ) : (
                    partner.name?.charAt(0).toUpperCase()
                  )}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{partner.name}</h1>
                  {partner.is_company === 0 && partner.company_name && (
                    <p className="text-lg text-gray-600 mt-1">
                      {partner.parent_id ? (
                        <Link href={`/contacts/${partner.parent_id}`} className="hover:text-primary hover:underline">
                          {partner.company_name}
                        </Link>
                      ) : (
                        partner.company_name
                      )}
                    </p>
                  )}
                </div>
                {partner.is_company === 1 ? (
                  <Badge variant="secondary" className="flex-shrink-0">
                    <Building2 className="h-4 w-4 mr-1" />
                    Company
                  </Badge>
                ) : (
                  <Badge variant="outline" className="flex-shrink-0">
                    <User className="h-4 w-4 mr-1" />
                    Contact
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                {partner.email && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Mail className="h-4 w-4 text-[#714B67] flex-shrink-0" />
                    <a href={`mailto:${partner.email}`} className="hover:text-[#714B67] hover:underline">
                      {partner.email}
                    </a>
                  </div>
                )}
                {(partner.phone || partner.mobile) && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Phone className="h-4 w-4 text-[#714B67] flex-shrink-0" />
                    <a href={`tel:${partner.mobile || partner.phone}`} className="hover:text-[#714B67] hover:underline">
                      {partner.mobile || partner.phone}
                    </a>
                  </div>
                )}
                {partner.website && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Globe className="h-4 w-4 text-[#714B67] flex-shrink-0" />
                    <a href={partner.website} target="_blank" rel="noopener noreferrer" className="hover:text-[#714B67] hover:underline truncate">
                      {partner.website}
                    </a>
                  </div>
                )}
                {fullAddress && (
                  <div className="flex items-start gap-2 text-gray-700 md:col-span-2">
                    <MapPin className="h-4 w-4 text-[#714B67] flex-shrink-0 mt-0.5" />
                    <span>{fullAddress}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Additional Details */}
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">Type</p>
              <p className="font-medium capitalize">{partner.type || 'Contact'}</p>
            </div>
            {partner.country_name && (
              <div>
                <p className="text-sm text-gray-500">Country</p>
                <p className="font-medium">{partner.country_name}</p>
              </div>
            )}
            {partner.create_date && (
              <div>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Created
                </p>
                <p className="font-medium">{new Date(partner.create_date).toLocaleDateString()}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contacts (if company) */}
        {partner.is_company === 1 && partner.contacts && partner.contacts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Contacts ({partner.contacts.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {partner.contacts.map((contact) => (
                  <Link key={contact.id} href={`/contacts/${contact.id}`}>
                    <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                      {contact.image_128 ? (
                        <img
                          src={`${API_URL}/images/${contact.image_128}`}
                          alt={contact.name}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-[#714B67] flex items-center justify-center text-white text-sm font-bold">
                          {contact.name?.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{contact.name}</p>
                        {contact.email && (
                          <p className="text-sm text-gray-500 truncate">{contact.email}</p>
                        )}
                        {contact.mobile && (
                          <p className="text-xs text-gray-400">{contact.mobile}</p>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
