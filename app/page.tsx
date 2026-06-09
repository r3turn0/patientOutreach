'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { PatientTable } from '@/components/patient-table'
import { FiltersPanel } from '@/components/filters-panel'
import { UploadModal } from '@/components/upload-modal'
import { UploadCloud, RefreshCw, Activity } from 'lucide-react'
import { MOCK_PATIENTS } from '@/lib/mock-data'
import type { Patient, PatientStatus } from '@/lib/types'

const PAGE_SIZE = 8
const POLL_INTERVAL_MS = 5000

export default function DashboardPage() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<PatientStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [lastPolled, setLastPolled] = useState<Date | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const fetchPatients = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true)
    else setIsRefreshing(true)
    await new Promise((r) => setTimeout(r, silent ? 400 : 800))
    setPatients(MOCK_PATIENTS)
    setLastPolled(new Date())
    if (!silent) setIsLoading(false)
    else setIsRefreshing(false)
  }, [])

  useEffect(() => {
    fetchPatients(false)
  }, [fetchPatients])

  useEffect(() => {
    const timer = setInterval(() => fetchPatients(true), POLL_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [fetchPatients])

  const filtered = patients.filter((p) => {
    const matchesSearch =
      search.length === 0 ||
      p.nameMasked.toLowerCase().includes(search.toLowerCase()) ||
      p.preferredLanguage.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalCount = filtered.length
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  useEffect(() => {
    setPage(1)
  }, [search, statusFilter])

  function formatLastPolled(d: Date) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Activity className="text-primary" size={22} aria-hidden="true" />
            <div>
              <h1 className="text-base font-semibold leading-tight text-foreground">
                Patient Outreach
              </h1>
              <p className="text-xs text-muted-foreground leading-tight">
                SMS Outreach Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {lastPolled && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  className={`size-1.5 rounded-full bg-emerald-500 ${isRefreshing ? 'animate-pulse' : ''}`}
                  aria-hidden="true"
                />
                Last synced {formatLastPolled(lastPolled)}
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchPatients(true)}
              disabled={isRefreshing}
              aria-label="Refresh patient list"
            >
              <RefreshCw
                data-icon="inline-start"
                size={14}
                className={isRefreshing ? 'animate-spin' : ''}
                aria-hidden="true"
              />
              Refresh
            </Button>
            <Button size="sm" onClick={() => setUploadOpen(true)}>
              <UploadCloud data-icon="inline-start" size={14} aria-hidden="true" />
              Upload
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        {!isLoading && patients.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Total Patients" value={patients.length} />
            <StatCard
              label="Awaiting Reply"
              value={patients.filter((p) => p.status === 'awaiting_reply').length}
              accent="yellow"
            />
            <StatCard
              label="Replied"
              value={patients.filter((p) => p.status === 'replied').length}
              accent="green"
            />
            <StatCard
              label="Opted Out / Unreachable"
              value={
                patients.filter(
                  (p) => p.status === 'opted_out' || p.status === 'unreachable'
                ).length
              }
              accent="red"
            />
          </div>
        )}

        <FiltersPanel
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />

        <PatientTable
          patients={paginated}
          isLoading={isLoading}
          page={page}
          pageSize={PAGE_SIZE}
          totalCount={totalCount}
          onPageChange={setPage}
        />
      </main>

      <UploadModal
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onSuccess={() => fetchPatients(true)}
      />
    </div>
  )
}

interface StatCardProps {
  label: string
  value: number
  accent?: 'green' | 'yellow' | 'red'
}

function StatCard({ label, value, accent }: StatCardProps) {
  const valueColor =
    accent === 'green'
      ? 'text-emerald-700'
      : accent === 'yellow'
      ? 'text-amber-600'
      : accent === 'red'
      ? 'text-red-600'
      : 'text-foreground'

  return (
    <div className="rounded-lg border bg-card px-4 py-3 flex flex-col gap-0.5">
      <p className="text-xs text-muted-foreground leading-snug text-balance">{label}</p>
      <p className={`text-2xl font-semibold tabular-nums ${valueColor}`}>{value}</p>
    </div>
  )
}
