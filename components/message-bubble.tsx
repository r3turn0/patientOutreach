'use client'

import { cn } from '@/lib/utils'
import { DeliveryBadge } from '@/components/status-badge'
import type { Message } from '@/lib/types'

interface MessageBubbleProps {
  message: Message
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isOutbound = message.direction === 'out'

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-1 max-w-[75%]',
        isOutbound ? 'self-end items-end' : 'self-start items-start'
      )}
    >
      <div
        className={cn(
          'rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
          isOutbound
            ? 'bg-primary text-primary-foreground rounded-br-sm'
            : 'bg-muted text-foreground rounded-bl-sm'
        )}
        role="article"
        aria-label={`${isOutbound ? 'Outbound' : 'Inbound'} message`}
      >
        {message.bodyPreview}
      </div>
      <div className="flex items-center gap-2 px-1">
        <time
          dateTime={message.createdAt}
          className="text-xs text-muted-foreground"
        >
          {formatDate(message.createdAt)} · {formatTime(message.createdAt)}
        </time>
        {isOutbound && (
          <DeliveryBadge status={message.deliveryStatus} />
        )}
      </div>
    </div>
  )
}
