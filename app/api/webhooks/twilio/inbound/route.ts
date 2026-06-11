import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyTwilioSignature } from '@/lib/webhookValidator'
import { audit } from '@/lib/auditLogger'

export const runtime = 'nodejs'

const STOP_PATTERN = /\b(stop|unsubscribe|cancel|quit|end)\b/i

export async function POST(req: NextRequest) {
  const signature = req.headers.get('x-twilio-signature') ?? ''
  const url = req.url
  const body = await req.formData()
  const params = Object.fromEntries(body.entries()) as Record<string, string>

  if (!verifyTwilioSignature(signature, url, params)) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  const { From, Body } = params

  if (!From || !Body) {
    return new NextResponse('Bad Request', { status: 400 })
  }

  const patient = await prisma.patient.findFirst({
    where: { phoneE164: From },
  })

  if (!patient) {
    // Unknown number — acknowledge and discard
    return new NextResponse('OK', { status: 200 })
  }

  // Store inbound message — body is stored server-side only, never returned to UI in full
  await prisma.message.create({
    data: {
      patientId: patient.id,
      direction: 'in',
      body: Body,
      deliveryStatus: 'delivered',
    },
  })

  const isStop = STOP_PATTERN.test(Body.trim())

  if (isStop) {
    // Permanent opt-out — TCPA compliance requirement
    await prisma.patient.update({
      where: { id: patient.id },
      data: { optedOut: true, status: 'opted_out' },
    })
    await prisma.statusHistoryEvent.create({
      data: { patientId: patient.id, status: 'opted_out' },
    })
    await audit('twilio', 'opted_out', { patientId: patient.id })
  } else {
    await prisma.patient.update({
      where: { id: patient.id },
      data: { status: 'replied' },
    })
    await prisma.statusHistoryEvent.create({
      data: { patientId: patient.id, status: 'replied' },
    })
    await audit('twilio', 'inbound_reply', { patientId: patient.id })
  }

  return new NextResponse('OK', { status: 200 })
}
