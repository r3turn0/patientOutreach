'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { StatusBadge, ContactabilityBadge } from '@/components/status-badge'
import { MessageBubble } from '@/components/message-bubble'
import { StatusTimeline } from '@/components/status-timeline'
import { ArrowLeft, AlertTriangle, Ban, UserX, MessagesSquare, GitBranch } from 'lucide-react'
import { getMockPatient } from '@/lib/mock-data'
import { ALERT_STATUSES } from '@/lib/status'
import type { PatientDetail } from '@/lib/types'

interface Props {
  params: Promise<{ id: string }>
}

export default function PatientDetailPage({ params }: Props) {
  const { id } = use(params)
  const router = useRouter()
  const [data, setData] = useState<PatientDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    setIsLoading(true)
    // Simulate network fetch
    const timer = setTimeout(() => {
      const result = getMockPatient(id)
      if (!result) {
        setNotFound(true)
      } else {
        setData(result)
      }
      setIsLoading(false)
    }, 600)
    return () => clearTimeout(timer)
  }, [id])

  const isAlertStatus = data?.patient && ALERT_STATUSES.includes(data.patient.status)
  const isOptedOut = data?.patient.status === 'opted_out'
  const isUnreachable = data?.patient.status === 'unreachable'

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/')}
            aria-label="Back to dashboard"
          >
            <ArrowLeft data-icon="inline-start" size={14} aria-hidden="true" />
            Dashboard
          </Button>
          <Separator orientation="vertical" className="h-5" />
          {isLoading ? (
            <Skeleton className="h-5 w-32" />
          ) : data ? (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-sm font-semibold text-foreground">
                {data.patient.nameMasked}
              </span>
              <span className="text-muted-foreground text-xs">·</span>
              <span className="text-xs text-muted-foreground">{data.patient.preferredLanguage}</span>
              <ContactabilityBadge contactability={data.patient.contactability} />
              <StatusBadge status={data.patient.status} />
            </div>
          ) : null}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        {notFound && (
          <Alert variant="destructive">
            <AlertTriangle className="size-4" />
            <AlertDescription>Patient not found. The ID may be invalid.</AlertDescription>
          </Alert>
        )}

        {/* Alert banner for special statuses */}
        {!isLoading && isAlertStatus && (
          <Alert className={
            isOptedOut
              ? 'border-red-200 bg-red-50 text-red-800'
              : isUnreachable
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }>
            {isOptedOut ? (
              <Ban className="size-4 text-red-600" aria-hidden="true" />
            ) : isUnreachable ? (
              <UserX className="size-4 text-red-600" aria-hidden="true" />
            ) : (
              <AlertTriangle className="size-4 text-amber-600" aria-hidden="true" />
            )}
            <AlertDescription className="font-medium">
              {isOptedOut
                ? 'This patient has permanently opted out. No further messages may be sent.'
                : isUnreachable
                ? 'This patient is unreachable. The phone number could not be validated.'
                : 'This patient has not responded. A human follow-up may be required.'}
            </AlertDescription>
          </Alert>
        )}

        {/* Two-column layout on md+ */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-5 items-start">
          {/* Message Timeline */}
          <section aria-labelledby="messages-heading">
            <div className="rounded-lg border bg-card overflow-hidden flex flex-col">
              <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/30">
                <MessagesSquare size={15} className="text-muted-foreground" aria-hidden="true" />
                <h2 id="messages-heading" className="text-sm font-semibold">
                  Message History
                </h2>
              </div>

              <div className="flex flex-col gap-3 p-4 min-h-[260px]">
                {isLoading ? (
                  <>
                    <div className="flex gap-2 self-start max-w-[70%]">
                      <Skeleton className="h-10 w-48 rounded-2xl" />
                    </div>
                    <div className="flex gap-2 self-end max-w-[70%]">
                      <Skeleton className="h-10 w-56 rounded-2xl" />
                    </div>
                    <div className="flex gap-2 self-end max-w-[70%]">
                      <Skeleton className="h-10 w-40 rounded-2xl" />
                    </div>
                  </>
                ) : data && data.messages.length > 0 ? (
                  data.messages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} />
                  ))
                ) : (
                  <div className="flex flex-1 items-center justify-center py-12">
                    <p className="text-sm text-muted-foreground">No messages yet.</p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Status Timeline */}
          <section aria-labelledby="timeline-heading">
            <div className="rounded-lg border bg-card overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/30">
                <GitBranch size={15} className="text-muted-foreground" aria-hidden="true" />
                <h2 id="timeline-heading" className="text-sm font-semibold">
                  Status Timeline
                </h2>
              </div>
              <div className="p-4">
                {isLoading ? (
                  <div className="flex flex-col gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="flex gap-3 items-start">
                        <Skeleton className="size-4 rounded-full mt-0.5 shrink-0" />
                        <div className="flex flex-col gap-1 flex-1">
                          <Skeleton className="h-3.5 w-28" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : data ? (
                  <StatusTimeline history={data.statusHistory} />
                ) : null}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
