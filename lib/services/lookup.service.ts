import { prisma } from '../db'
import { twilioClient } from '../twilioClient'
import { assertTransition } from '../stateMachine'
import { audit } from '../auditLogger'

export async function validatePatient(patientId: string): Promise<void> {
  const patient = await prisma.patient.findUnique({ where: { id: patientId } })
  if (!patient || !patient.phoneE164) {
    await prisma.patient.update({
      where: { id: patientId },
      data: { status: 'unreachable', contactability: 'unreachable' },
    })
    return
  }

  // Transition: pending_validation → validating
  assertTransition(patient.status, 'validating')
  await prisma.patient.update({ where: { id: patientId }, data: { status: 'validating' } })
  await prisma.statusHistoryEvent.create({ data: { patientId, status: 'validating' } })

  const lookup = await twilioClient.lookups.v2
    .phoneNumbers(patient.phoneE164)
    .fetch({ fields: 'line_type_intelligence' })

  let contactability: 'sms' | 'voice_only' | 'unreachable'
  let nextStatus: string

  if (!lookup.valid) {
    contactability = 'unreachable'
    nextStatus = 'unreachable'
  } else if (lookup.lineTypeIntelligence?.type === 'mobile') {
    contactability = 'sms'
    nextStatus = 'ready_sms'
  } else {
    contactability = 'voice_only'
    nextStatus = 'voice_only'
  }

  assertTransition('validating', nextStatus)

  await prisma.patient.update({
    where: { id: patientId },
    data: {
      numberValid: lookup.valid ?? false,
      lineType: (lookup.lineTypeIntelligence?.type ?? 'unknown') as any,
      contactability,
      status: nextStatus as any,
    },
  })

  await prisma.statusHistoryEvent.create({ data: { patientId, status: nextStatus } })
  await audit('system', 'phone_validated', { patientId, contactability, nextStatus })
}
