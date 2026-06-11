export const transitions: Record<string, string[]> = {
  pending_validation: ['validating'],
  validating:         ['ready_sms', 'voice_only', 'unreachable'],
  ready_sms:          ['sms_sent'],
  sms_sent:           ['sms_delivered', 'sms_failed'],
  sms_delivered:      ['awaiting_reply'],
  awaiting_reply:     ['replied', 'opted_out', 'followup_sent'],
  followup_sent:      ['awaiting_reply', 'no_response'],
}

export function assertTransition(from: string, to: string): void {
  if (!transitions[from]?.includes(to)) {
    throw new Error(`Invalid transition: ${from} → ${to}`)
  }
}
