import { NextRequest, NextResponse } from 'next/server'
import { getPatientById } from '@/lib/services/patient.service'

export const runtime = 'nodejs'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const data = await getPatientById(id)

  if (!data) {
    return NextResponse.json({ error: 'Patient not found' }, { status: 404 })
  }

  return NextResponse.json(data)
}
