'use client'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { STATUS_CONFIG, DELIVERY_STATUS_CONFIG, CONTACTABILITY_CONFIG } from '@/lib/status'
import type { PatientStatus, DeliveryStatus, Contactability } from '@/lib/types'

const COLOR_CLASSES = {
  green:  'bg-emerald-50 text-emerald-700 border-emerald-200',
  yellow: 'bg-amber-50 text-amber-700 border-amber-200',
  red:    'bg-red-50 text-red-700 border-red-200',
  gray:   'bg-muted text-muted-foreground border-border',
  blue:   'bg-blue-50 text-blue-700 border-blue-200',
}

interface StatusBadgeProps {
  status: PatientStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? { label: status, color: 'gray' as const }
  return (
    <Badge
      variant="outline"
      className={cn(
        'font-medium text-xs border',
        COLOR_CLASSES[config.color],
        className
      )}
    >
      {config.label}
    </Badge>
  )
}

interface DeliveryBadgeProps {
  status: DeliveryStatus
  className?: string
}

export function DeliveryBadge({ status, className }: DeliveryBadgeProps) {
  const config = DELIVERY_STATUS_CONFIG[status] ?? { label: status, color: 'gray' as const }
  return (
    <Badge
      variant="outline"
      className={cn(
        'font-medium text-xs border',
        COLOR_CLASSES[config.color],
        className
      )}
    >
      {config.label}
    </Badge>
  )
}

interface ContactabilityBadgeProps {
  contactability: Contactability
  className?: string
}

export function ContactabilityBadge({ contactability, className }: ContactabilityBadgeProps) {
  const config = CONTACTABILITY_CONFIG[contactability] ?? { label: contactability, color: 'gray' as const }
  return (
    <Badge
      variant="outline"
      className={cn(
        'font-medium text-xs border',
        COLOR_CLASSES[config.color],
        className
      )}
    >
      {config.label}
    </Badge>
  )
}
