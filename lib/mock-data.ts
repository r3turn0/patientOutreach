import type { Patient, PatientDetail, UploadResult } from './types'

export const MOCK_PATIENTS: Patient[] = [
  {
    id: 'p-001',
    nameMasked: 'J*** D***',
    preferredLanguage: 'English',
    contactability: 'sms',
    status: 'awaiting_reply',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
  },
  {
    id: 'p-002',
    nameMasked: 'M*** R***',
    preferredLanguage: 'Spanish',
    contactability: 'sms',
    status: 'sms_delivered',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'p-003',
    nameMasked: 'L*** T***',
    preferredLanguage: 'English',
    contactability: 'voice_only',
    status: 'voice_only',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: 'p-004',
    nameMasked: 'A*** K***',
    preferredLanguage: 'Vietnamese',
    contactability: 'sms',
    status: 'replied',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 'p-005',
    nameMasked: 'R*** P***',
    preferredLanguage: 'English',
    contactability: 'unreachable',
    status: 'unreachable',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
  },
  {
    id: 'p-006',
    nameMasked: 'C*** N***',
    preferredLanguage: 'Chinese',
    contactability: 'sms',
    status: 'opted_out',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
  },
  {
    id: 'p-007',
    nameMasked: 'E*** V***',
    preferredLanguage: 'English',
    contactability: 'sms',
    status: 'followup_sent',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 'p-008',
    nameMasked: 'B*** W***',
    preferredLanguage: 'English',
    contactability: 'sms',
    status: 'pending_validation',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: 'p-009',
    nameMasked: 'S*** M***',
    preferredLanguage: 'Korean',
    contactability: 'sms',
    status: 'sms_sent',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
  },
  {
    id: 'p-010',
    nameMasked: 'T*** G***',
    preferredLanguage: 'English',
    contactability: 'sms',
    status: 'no_response',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: 'p-011',
    nameMasked: 'D*** H***',
    preferredLanguage: 'Tagalog',
    contactability: 'sms',
    status: 'ready_sms',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
  },
  {
    id: 'p-012',
    nameMasked: 'F*** L***',
    preferredLanguage: 'English',
    contactability: 'sms',
    status: 'validating',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 1).toISOString(),
  },
]

export const MOCK_PATIENT_DETAIL: Record<string, PatientDetail> = {
  'p-001': {
    patient: MOCK_PATIENTS[0],
    messages: [
      {
        id: 'm-001',
        direction: 'out',
        bodyPreview: 'Hi, this is a reminder about your upcoming appointment on…',
        deliveryStatus: 'delivered',
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      },
      {
        id: 'm-002',
        direction: 'in',
        bodyPreview: 'Yes I will be there, thank you for the reminder.',
        deliveryStatus: 'delivered',
        createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      },
      {
        id: 'm-003',
        direction: 'out',
        bodyPreview: 'Great! Please remember to bring your insurance card and…',
        deliveryStatus: 'delivered',
        createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
      },
    ],
    statusHistory: [
      { status: 'pending_validation', timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
      { status: 'validating', timestamp: new Date(Date.now() - 1000 * 60 * 55).toISOString() },
      { status: 'ready_sms', timestamp: new Date(Date.now() - 1000 * 60 * 50).toISOString() },
      { status: 'sms_sent', timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString() },
      { status: 'sms_delivered', timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
      { status: 'awaiting_reply', timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
    ],
  },
  'p-004': {
    patient: MOCK_PATIENTS[3],
    messages: [
      {
        id: 'm-010',
        direction: 'out',
        bodyPreview: 'Hello, we are reaching out about your scheduled visit…',
        deliveryStatus: 'delivered',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      },
      {
        id: 'm-011',
        direction: 'in',
        bodyPreview: 'Can I reschedule to next week?',
        deliveryStatus: 'delivered',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      },
    ],
    statusHistory: [
      { status: 'pending_validation', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString() },
      { status: 'validating', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6.8).toISOString() },
      { status: 'ready_sms', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6.5).toISOString() },
      { status: 'sms_sent', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6.1).toISOString() },
      { status: 'sms_delivered', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString() },
      { status: 'awaiting_reply', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString() },
      { status: 'replied', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() },
    ],
  },
}

export const MOCK_UPLOAD_RESULT: UploadResult = {
  imported: 87,
  skipped: 13,
  reasons: {
    'Duplicate phone number': 6,
    'Invalid phone format': 4,
    'Missing required field': 3,
  },
}

export function getMockPatient(id: string): PatientDetail | null {
  if (MOCK_PATIENT_DETAIL[id]) return MOCK_PATIENT_DETAIL[id]
  const patient = MOCK_PATIENTS.find((p) => p.id === id)
  if (!patient) return null
  return {
    patient,
    messages: [],
    statusHistory: [
      { status: 'pending_validation', timestamp: patient.lastActivityAt },
    ],
  }
}
