'use client'

import { useState, useRef, useCallback } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { UploadCloud, FileSpreadsheet, CheckCircle2, AlertCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { UploadResult } from '@/lib/types'

type UploadState = 'idle' | 'dragging' | 'uploading' | 'done' | 'error'

interface UploadModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (result: UploadResult) => void
}

export function UploadModal({ open, onOpenChange, onSuccess }: UploadModalProps) {
  const [state, setState] = useState<UploadState>('idle')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<UploadResult | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleClose() {
    if (state === 'uploading') return
    onOpenChange(false)
    setTimeout(() => {
      setState('idle')
      setProgress(0)
      setResult(null)
      setFileName(null)
      setError(null)
    }, 300)
  }

  async function uploadFile(file: File) {
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.csv')) {
      setError('Only .xlsx or .csv files are supported.')
      setState('error')
      return
    }

    setFileName(file.name)
    setError(null)
    setState('uploading')
    setProgress(0)

    // Animate progress bar while the real request is in-flight
    let p = 0
    const interval = setInterval(() => {
      p = Math.min(p + Math.random() * 12 + 4, 90)
      setProgress(p)
    }, 200)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', { method: 'POST', body: formData })

      clearInterval(interval)
      setProgress(100)

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.error ?? `Server error ${res.status}`)
      }

      const uploadResult: UploadResult = await res.json()
      setResult(uploadResult)
      setState('done')
      onSuccess?.(uploadResult)
    } catch (err) {
      clearInterval(interval)
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.')
      setState('error')
    }
  }

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    uploadFile(files[0])
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setState('idle')
    handleFiles(e.dataTransfer.files)
  }, [])

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setState('dragging')
  }, [])

  const onDragLeave = useCallback(() => {
    setState('idle')
  }, [])

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload Patient List</DialogTitle>
          <DialogDescription>
            Upload an .xlsx or .csv file. Patient data will be validated and imported.
            No PHI will be logged during this process.
          </DialogDescription>
        </DialogHeader>

        {state === 'idle' || state === 'dragging' ? (
          <div
            className={cn(
              'mt-2 flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-10 transition-colors cursor-pointer',
              state === 'dragging'
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 hover:bg-muted/30'
            )}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="Upload file drop zone"
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
          >
            <UploadCloud className="text-muted-foreground" size={40} aria-hidden="true" />
            <div className="text-center">
              <p className="text-sm font-medium">Drag & drop a file here</p>
              <p className="text-xs text-muted-foreground mt-1">
                or click to browse — .xlsx, .csv accepted
              </p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.csv"
              className="sr-only"
              aria-hidden="true"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>
        ) : null}

        {state === 'error' && (
          <Alert variant="destructive" className="mt-2">
            <AlertCircle className="size-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {state === 'uploading' && (
          <div className="mt-2 flex flex-col gap-4">
            <div className="flex items-center gap-3 rounded-md border bg-muted/30 p-3">
              <FileSpreadsheet className="text-muted-foreground shrink-0" size={20} aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{fileName}</p>
                <p className="text-xs text-muted-foreground">Uploading...</p>
              </div>
            </div>
            <Progress value={progress} aria-label={`Upload progress: ${Math.round(progress)}%`} />
            <p className="text-xs text-center text-muted-foreground">{Math.round(progress)}%</p>
          </div>
        )}

        {state === 'done' && result && (
          <div className="mt-2 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span className="text-sm font-medium">Import complete</span>
            </div>

            <div className="rounded-md border bg-muted/30 p-4 flex flex-col gap-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Rows imported</span>
                <span className="font-semibold text-emerald-700">{result.imported}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Rows skipped</span>
                <span className="font-semibold text-amber-600">{result.skipped}</span>
              </div>

              {Object.keys(result.reasons).length > 0 && (
                <>
                  <Separator />
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Skip Reasons
                  </p>
                  {Object.entries(result.reasons).map(([reason, count]) => (
                    <div key={reason} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{reason}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </>
              )}
            </div>

            <Button onClick={handleClose} className="w-full">
              Done
            </Button>
          </div>
        )}

        {(state === 'idle' || state === 'dragging' || state === 'error') && (
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
