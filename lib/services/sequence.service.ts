import { sendSms } from './sms.service'
import { followupQueue } from '../queue'

const FOLLOWUP_DELAY_MS = 48 * 60 * 60 * 1000 // 48 hours

const INITIAL_MESSAGE =
  'Hello, this is an outreach message from your care team. ' +
  'Please reply to this message if you have any questions. ' +
  'Reply STOP to opt out.'

const FOLLOWUP_MESSAGE =
  'This is a follow-up from your care team. ' +
  'We wanted to check in. Please reply if you have any questions. ' +
  'Reply STOP to opt out.'

export async function startSmsSequence(patientId: string): Promise<void> {
  await sendSms(patientId, INITIAL_MESSAGE)

  await followupQueue.add(
    'followup',
    { patientId },
    { delay: FOLLOWUP_DELAY_MS, jobId: `followup:${patientId}` }
  )
}

export async function sendFollowup(patientId: string): Promise<void> {
  await sendSms(patientId, FOLLOWUP_MESSAGE)
}
