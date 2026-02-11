import { Archive } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface ArchivedBadgeProps {
  active?: number | boolean
  variant?: 'corner' | 'inline'
}

export function ArchivedBadge({ active, variant = 'inline' }: ArchivedBadgeProps) {
  // If active is 1 or true, not archived
  if (active === 1 || active === true) return null

  // If active is explicitly 0 or false, show archived
  if (active === 0 || active === false) {
    if (variant === 'corner') {
      return (
        <div className="absolute top-0 right-0 overflow-hidden w-16 h-16 pointer-events-none">
          <div className="absolute top-2 -right-8 w-24 bg-amber-500 text-white text-xs font-semibold py-0.5 rotate-45 text-center shadow-sm">
            Archived
          </div>
        </div>
      )
    }

    return (
      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
        <Archive className="h-3 w-3 mr-1" />
        Archived
      </Badge>
    )
  }

  return null
}
