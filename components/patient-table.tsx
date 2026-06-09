'use client'

import { useRouter } from 'next/navigation'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { StatusBadge, ContactabilityBadge } from '@/components/status-badge'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Patient } from '@/lib/types'

interface PatientTableProps {
  patients: Patient[]
  isLoading: boolean
  page: number
  pageSize: number
  totalCount: number
  onPageChange: (page: number) => void
}

export function PatientTable({
  patients,
  isLoading,
  page,
  pageSize,
  totalCount,
  onPageChange,
}: PatientTableProps) {
  const router = useRouter()
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, totalCount)

  function formatRelativeTime(isoString: string) {
    const diff = Date.now() - new Date(isoString).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    return `${days}d ago`
  }

  if (!isLoading && patients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-2 text-muted-foreground">
        <p className="text-sm font-medium">No patients found</p>
        <p className="text-xs">Try adjusting your search or filter criteria.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="w-[200px]">Patient</TableHead>
              <TableHead>Language</TableHead>
              <TableHead>Contactability</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Last Activity</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: pageSize }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-4 w-14 ml-auto" /></TableCell>
                  </TableRow>
                ))
              : patients.map((patient) => (
                  <TableRow
                    key={patient.id}
                    className="cursor-pointer hover:bg-muted/30 transition-colors"
                    onClick={() => router.push(`/patient/${patient.id}`)}
                    tabIndex={0}
                    role="link"
                    aria-label={`View details for patient ${patient.nameMasked}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        router.push(`/patient/${patient.id}`)
                      }
                    }}
                  >
                    <TableCell className="font-mono text-sm font-medium">
                      {patient.nameMasked}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {patient.preferredLanguage}
                    </TableCell>
                    <TableCell>
                      <ContactabilityBadge contactability={patient.contactability} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={patient.status} />
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground tabular-nums">
                      {formatRelativeTime(patient.lastActivityAt)}
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {!isLoading && totalCount > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Showing {start}–{end} of {totalCount} patients
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={14} aria-hidden="true" />
            </Button>
            <span className="text-xs px-2 text-muted-foreground">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              aria-label="Next page"
            >
              <ChevronRight size={14} aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
