import { prisma } from '../db'
import { twilioClient } from '../twilioClient'
import { assertSendable } from '../phoneGuard'
import { assertTransition } from '../stateMachine'
import { audit } from '../auditLogger'

if (!process.env.TWILIO_NUMBER) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('TWILIO_NUMBER must be set in production')
  }
}

export async function sendSms(patientId: string, body: string): Promise<void> {
  const patient = await prisma.patient.findUnique({ where: { id: patientId } })
  if (!patient) throw new Error(`Patient ${patientId} not found`)
  if (patient.optedOut) throw new Error(`Patient ${patientId} has opted out`)
  if (!patient.phoneE164) throw new Error(`Patient ${patientId} has no phone number`)

  // Enforce phone guard — blocks non-allowlisted numbers outside production
  assertSendable(patient.phoneE164)

  // Validate state machine transition
  assertTransition(patient.status, 'sms_sent')

  const message = await twilioClient.messages.create({
    to: patient.phoneE164,
    from: process.env.TWILIO_NUMBER!,
    body,
    statusCallback: `${process.env.NEXT_PUBLIC_BASE_URL}/api/webhooks/twilio/status`,
  })

  await prisma.message.create({
    data: {
      patientId,
      direction: 'out',
      body,
      twilioSid: message.sid,
      deliveryStatus: 'sent',
    },
  })

  await prisma.patient.update({
    where: { id: patientId },
    data: { status: 'sms_sent' },
  })

  await prisma.statusHistoryEvent.create({
    data: { patientId, status: 'sms_sent' },
  })

  await audit('system', 'sms_sent', { patientId, twilioSid: message.sid })
}
