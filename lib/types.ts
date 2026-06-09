export type Contactability = 'sms' | 'voice_only' | 'unreachable'

export type PatientStatus =
  | 'pending_validation'
  | 'validating'
  | 'ready_sms'
  | 'sms_sent'
  | 'sms_delivered'
  | 'awaiting_reply'
  | 'replied'
  | 'opted_out'
  | 'followup_sent'
  | 'no_response'
  | 'voice_only'
  | 'unreachable'

export type DeliveryStatus = 'sent' | 'delivered' | 'failed' | 'undelivered' | 'queued'

export interface Patient {
  id: string
  nameMasked: string
  preferredLanguage: string
  contactability: Contactability
  status: PatientStatus
  lastActivityAt: string
}

export interface Message {
  id: string
  direction: 'in' | 'out'
  bodyPreview: string
  deliveryStatus: DeliveryStatus
  createdAt: string
}

export interface StatusHistoryEntry {
  status: PatientStatus
  timestamp: string
}

export interface PatientDetail {
  patient: Patient
  messages: Message[]
  statusHistory: StatusHistoryEntry[]
}

export interface UploadResult {
  imported: number
  skipped: number
  reasons: Record<string, number>
}
