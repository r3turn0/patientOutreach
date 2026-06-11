import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyTwilioSignature } from '@/lib/webhookValidator'
import { assertTransition } from '@/lib/stateMachine'
import { audit } from '@/lib/auditLogger'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  const signature = req.headers.get('x-twilio-signature') ?? ''
  const url = req.url
  const body = await req.formData()
  const params = Object.fromEntries(body.entries()) as Record<string, string>

  if (!verifyTwilioSignature(signature, url, params)) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  const { MessageSid, MessageStatus } = params

  if (!MessageSid || !MessageStatus) {
    return new NextResponse('Bad Request', { status: 400 })
  }

  const message = await prisma.message.findFirst({
    where: { twilioSid: MessageSid },
  })

  if (!message) {
    // Unknown SID — acknowledge Twilio and move on
    return new NextResponse('OK', { status: 200 })
  }

  await prisma.message.update({
    where: { id: message.id },
    data: { deliveryStatus: MessageStatus },
  })

  // Map Twilio delivery status to patient status
  if (MessageStatus === 'delivered') {
    const patient = await prisma.patient.findUnique({ where: { id: message.patientId } })
    if (patient) {
      try {
        assertTransition(patient.status, 'awaiting_reply')
        await prisma.patient.update({
          where: { id: message.patientId },
          data: { status: 'awaiting_reply' },
        })
        await prisma.statusHistoryEvent.create({
          data: { patientId: message.patientId, status: 'awaiting_reply' },
        })
        await audit('twilio', 'delivery_update', {
          patientId: message.patientId,
          messageId: message.id,
          deliveryStatus: MessageStatus,
        })
      } catch {
        // Transition guard — patient may already be in a later state; ignore
      }
    }
  }

  if (MessageStatus === 'failed' || MessageStatus === 'undelivered') {
    const patient = await prisma.patient.findUnique({ where: { id: message.patientId } })
    if (patient && patient.status === 'sms_sent') {
      await prisma.patient.update({
        where: { id: message.patientId },
        data: { status: 'sms_failed' },
      })
      await prisma.statusHistoryEvent.create({
        data: { patientId: message.patientId, status: 'sms_failed' },
      })
    }
  }

  return new NextResponse('OK', { status: 200 })
}
