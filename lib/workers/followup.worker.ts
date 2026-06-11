import { Worker } from 'bullmq'
import { prisma } from '../db'
import { sendSms } from '../services/sms.service'
import { assertTransition } from '../stateMachine'
import { audit } from '../auditLogger'
import { redisConnection } from '../queue'

export function startFollowupWorker() {
  const worker = new Worker<{ patientId: string }>(
    'followups',
    async (job) => {
      const { patientId } = job.data

      const patient = await prisma.patient.findUnique({ where: { id: patientId } })

      if (!patient) {
        return
      }

      // Skip if the patient has already replied, opted out, or is no longer awaiting
      if (patient.status !== 'awaiting_reply' || patient.optedOut) {
        return
      }

      assertTransition(patient.status, 'followup_sent')

      const FOLLOWUP_MESSAGE =
        'This is a follow-up from your care team. ' +
        'We wanted to check in. Please reply if you have any questions. ' +
        'Reply STOP to opt out.'

      await sendSms(patientId, FOLLOWUP_MESSAGE)

      await prisma.patient.update({
        where: { id: patientId },
        data: { status: 'followup_sent' },
      })

      await prisma.statusHistoryEvent.create({
        data: { patientId, status: 'followup_sent' },
      })

      await audit('system', 'followup_sent', { patientId })
    },
    {
      connection: redisConnection,
      concurrency: 5,
    }
  )

  worker.on('failed', (job, err) => {
    console.error(`[followup worker] Job ${job?.id} failed:`, err.message)
  })

  return worker
}
