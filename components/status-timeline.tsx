'use client'

import { cn } from '@/lib/utils'
import { STATUS_CONFIG } from '@/lib/status'
import { CheckCircle2, Circle } from 'lucide-react'
import type { StatusHistoryEntry } from '@/lib/types'

interface StatusTimelineProps {
  history: StatusHistoryEntry[]
}

export function StatusTimeline({ history }: StatusTimelineProps) {
  if (history.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-4">No status history available.</p>
    )
  }

  function formatDateTime(iso: string) {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <ol className="flex flex-col" aria-label="Status history timeline">
      {history.map((entry, index) => {
        const isLast = index === history.length - 1
        const config = STATUS_CONFIG[entry.status] ?? { label: entry.status, color: 'gray' as const }

        const dotColor =
          config.color === 'green'
            ? 'text-emerald-600'
            : config.color === 'yellow'
            ? 'text-amber-500'
            : config.color === 'red'
            ? 'text-red-500'
            : config.color === 'blue'
            ? 'text-blue-500'
            : 'text-muted-foreground'

        return (
          <li key={index} className="flex gap-3">
            {/* Icon + connecting line */}
            <div className="flex flex-col items-center">
              {isLast ? (
                <CheckCircle2
                  size={18}
                  className={cn('shrink-0 mt-0.5', dotColor)}
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  size={18}
                  className="shrink-0 mt-0.5 text-muted-foreground/40"
                  aria-hidden="true"
                />
              )}
              {!isLast && (
                <div className="w-px flex-1 my-1 bg-border" aria-hidden="true" />
              )}
            </div>

            {/* Content */}
            <div className={cn('pb-4', isLast && 'pb-0')}>
              <p className={cn('text-sm font-medium leading-tight', isLast ? dotColor : 'text-foreground')}>
                {config.label}
              </p>
              <time
                dateTime={entry.timestamp}
                className="text-xs text-muted-foreground"
              >
                {formatDateTime(entry.timestamp)}
              </time>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
