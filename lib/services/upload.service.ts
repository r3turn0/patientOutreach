import * as XLSX from 'xlsx'
import { prisma } from '../db'
import { audit } from '../auditLogger'
import { validatePatient } from './lookup.service'

interface RawRow {
  scfhpMemberId?: unknown
  firstName?: unknown
  lastName?: unknown
  phoneE164?: unknown
  preferredLanguage?: unknown
  [key: string]: unknown
}

function mapRowToPatient(row: RawRow, batchId: string) {
  const scfhpMemberId = String(row['scfhpMemberId'] ?? row['member_id'] ?? '').trim()
  const firstName     = String(row['firstName']     ?? row['first_name']  ?? '').trim()
  const lastName      = String(row['lastName']      ?? row['last_name']   ?? '').trim()
  const phoneE164     = String(row['phoneE164']      ?? row['phone']       ?? '').trim() || null
  const preferredLanguage = String(row['preferredLanguage'] ?? row['language'] ?? '').trim() || null

  if (!scfhpMemberId) throw new Error('Missing scfhpMemberId')
  if (!firstName)     throw new Error('Missing firstName')
  if (!lastName)      throw new Error('Missing lastName')

  return { scfhpMemberId, firstName, lastName, phoneE164, preferredLanguage, uploadBatchId: batchId }
}

export async function processUpload(fileBuffer: Buffer): Promise<{
  imported: number
  skipped: number
  reasons: Record<string, number>
}> {
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows  = XLSX.utils.sheet_to_json<RawRow>(sheet)

  const batchId = crypto.randomUUID()
  let imported = 0
  const skipReasons: Record<string, number> = {}

  for (const row of rows) {
    try {
      const data = mapRowToPatient(row, batchId)

      // Check for duplicate member ID
      const existing = await prisma.patient.findFirst({
        where: { scfhpMemberId: data.scfhpMemberId },
      })
      if (existing) {
        skipReasons['duplicate_member_id'] = (skipReasons['duplicate_member_id'] ?? 0) + 1
        continue
      }

      const patient = await prisma.patient.create({
        data: {
          ...data,
          status: 'pending_validation',
          contactability: 'unreachable',
        },
      })

      // Record initial status history
      await prisma.statusHistoryEvent.create({
        data: { patientId: patient.id, status: 'pending_validation' },
      })

      // Kick off async phone validation — do not await, fire-and-forget
      validatePatient(patient.id).catch(() => {
        // Validation failures are handled inside validatePatient
      })

      imported++
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'unknown_error'
      skipReasons[reason] = (skipReasons[reason] ?? 0) + 1
    }
  }

  await audit('system', 'upload_processed', {
    batchId,
    totalRows: rows.length,
    imported,
    skipped: rows.length - imported,
  })

  return {
    imported,
    skipped: rows.length - imported,
    reasons: skipReasons,
  }
}
