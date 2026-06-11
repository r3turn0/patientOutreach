import { NextRequest, NextResponse } from 'next/server'
import { getAllPatients } from '@/lib/services/patient.service'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const status = searchParams.get('status') ?? undefined
  const search = searchParams.get('search') ?? undefined

  const patients = await getAllPatients({ status, search })
  return NextResponse.json({ patients })
}
