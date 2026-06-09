'use client'

import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ALL_STATUSES, STATUS_CONFIG } from '@/lib/status'
import type { PatientStatus } from '@/lib/types'

interface FiltersPanelProps {
  search: string
  onSearchChange: (value: string) => void
  statusFilter: PatientStatus | 'all'
  onStatusFilterChange: (value: PatientStatus | 'all') => void
}

export function FiltersPanel({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}: FiltersPanelProps) {
  const hasActiveFilters = search.length > 0 || statusFilter !== 'all'

  function clearAll() {
    onSearchChange('')
    onStatusFilterChange('all')
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1 max-w-sm">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          size={15}
          aria-hidden="true"
        />
        <Input
          placeholder="Search by name or language..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
          aria-label="Search patients"
        />
      </div>

      <Select
        value={statusFilter}
        onValueChange={(v) => onStatusFilterChange(v as PatientStatus | 'all')}
      >
        <SelectTrigger className="w-52" aria-label="Filter by status">
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          {ALL_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {STATUS_CONFIG[s].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearAll}
          aria-label="Clear all filters"
        >
          <X data-icon="inline-start" />
          Clear
        </Button>
      )}
    </div>
  )
}
