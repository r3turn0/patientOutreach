import { NextRequest, NextResponse } from 'next/server'
import { processUpload } from '@/lib/services/upload.service'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file')

  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  const name = (file as File).name
  if (!name.endsWith('.xlsx') && !name.endsWith('.csv')) {
    return NextResponse.json(
      { error: 'Only .xlsx or .csv files are supported' },
      { status: 422 }
    )
  }

  const buffer = Buffer.from(await (file as File).arrayBuffer())

  const result = await processUpload(buffer)
  return NextResponse.json(result)
}
