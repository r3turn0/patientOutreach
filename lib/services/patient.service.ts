import { prisma } from '../db'

/** Mask a name for API responses — never expose raw PII */
function maskName(first: string, last: string): string {
  return `${first[0] ?? '?'}*** ${last[0] ?? '?'}***`
}

export async function getAllPatients(filters?: {
  status?: string
  search?: string
}) {
  const patients = await prisma.patient.findMany({
    where: {
      ...(filters?.status ? { status: filters.status as any } : {}),
    },
    orderBy: { updatedAt: 'desc' },
  })

  const search = filters?.search?.toLowerCase()

  return patients
    .filter((p) => {
      if (!search) return true
      return (
        maskName(p.firstName, p.lastName).toLowerCase().includes(search) ||
        p.scfhpMemberId.toLowerCase().includes(search)
      )
    })
    .map((p) => ({
      id: p.id,
      nameMasked: maskName(p.firstName, p.lastName),
      preferredLanguage: p.preferredLanguage ?? 'Unknown',
      contactability: p.contactability,
      status: p.status,
      lastActivityAt: p.updatedAt.toISOString(),
    }))
}

export async function getPatientById(id: string) {
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
      statusHistory: { orderBy: { timestamp: 'asc' } },
    },
  })

  if (!patient) return null

  return {
    patient: {
      id: patient.id,
      nameMasked: maskName(patient.firstName, patient.lastName),
      preferredLanguage: patient.preferredLanguage ?? 'Unknown',
      contactability: patient.contactability,
      status: patient.status,
      lastActivityAt: patient.updatedAt.toISOString(),
    },
    messages: patient.messages.map((m) => ({
      id: m.id,
      direction: m.direction,
      // Truncate body preview — do not expose full message body
      bodyPreview: m.body.slice(0, 120) + (m.body.length > 120 ? '…' : ''),
      deliveryStatus: m.deliveryStatus ?? 'sent',
      createdAt: m.createdAt.toISOString(),
    })),
    statusHistory: patient.statusHistory.map((h) => ({
      status: h.status,
      timestamp: h.timestamp.toISOString(),
    })),
  }
}
