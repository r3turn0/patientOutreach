import type { PatientStatus, DeliveryStatus, Contactability } from './types'

export interface StatusConfig {
  label: string
  color: 'green' | 'yellow' | 'red' | 'gray' | 'blue'
}

export const STATUS_CONFIG: Record<PatientStatus, StatusConfig> = {
  pending_validation: { label: 'Pending Validation', color: 'gray' },
  validating:         { label: 'Validating',         color: 'blue' },
  ready_sms:          { label: 'Ready to Send',      color: 'blue' },
  sms_sent:           { label: 'SMS Sent',            color: 'yellow' },
  sms_delivered:      { label: 'SMS Delivered',       color: 'yellow' },
  awaiting_reply:     { label: 'Awaiting Reply',      color: 'yellow' },
  replied:            { label: 'Replied',             color: 'green' },
  opted_out:          { label: 'Opted Out',           color: 'red' },
  followup_sent:      { label: 'Follow-up Sent',      color: 'yellow' },
  no_response:        { label: 'No Response',         color: 'gray' },
  voice_only:         { label: 'Voice Only',          color: 'gray' },
  unreachable:        { label: 'Unreachable',         color: 'red' },
}

export const DELIVERY_STATUS_CONFIG: Record<DeliveryStatus, StatusConfig> = {
  queued:      { label: 'Queued',      color: 'gray' },
  sent:        { label: 'Sent',        color: 'blue' },
  delivered:   { label: 'Delivered',   color: 'green' },
  failed:      { label: 'Failed',      color: 'red' },
  undelivered: { label: 'Undelivered', color: 'red' },
}

export const CONTACTABILITY_CONFIG: Record<Contactability, StatusConfig> = {
  sms:         { label: 'SMS',         color: 'green' },
  voice_only:  { label: 'Voice Only',  color: 'gray' },
  unreachable: { label: 'Unreachable', color: 'red' },
}

export const ALL_STATUSES = Object.keys(STATUS_CONFIG) as PatientStatus[]

// State machine transitions (mirrors backend stateMachine.service.ts)
export const TRANSITIONS: Record<string, string[]> = {
  pending_validation: ['validating'],
  validating: ['ready_sms', 'voice_only', 'unreachable'],
  ready_sms: ['sms_sent'],
  sms_sent: ['sms_delivered', 'sms_failed'],
  sms_delivered: ['awaiting_reply'],
  awaiting_reply: ['replied', 'opted_out', 'followup_sent'],
  followup_sent: ['awaiting_reply', 'no_response'],
}

// Ordered list of terminal/alert statuses that need a banner
export const ALERT_STATUSES: PatientStatus[] = ['opted_out', 'unreachable', 'no_response']
