import { NextRequest, NextResponse } from 'next/server'
import { materialFile } from '@/lib/materials'

export const dynamic = 'force-dynamic'

/** GET — the director opens any attached file (the middleware checks the admin session). */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    return await materialFile((await params).id, {})
  } catch (error) {
    console.error('[admin/materials/:id GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось открыть файл' }, { status: 500 })
  }
}
