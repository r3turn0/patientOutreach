import { prisma } from './db'

export async function audit(
  actor: string,
  action: string,
  detail: Record<string, unknown>,
  patientId?: string
): Promise<void> {
  // Never log PHI — strip name/phone fields before persisting
  const safeDetail = Object.fromEntries(
    Object.entries(detail).filter(
      ([k]) => !['firstName', 'lastName', 'phoneE164', 'name', 'body'].includes(k)
    )
  )

  await prisma.auditEvent.create({
    data: {
      actor,
      action,
      detailJson: safeDetail,
      ...(patientId ? { patientId } : {}),
    },
  })
}
