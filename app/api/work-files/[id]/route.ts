import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { fileResponse } from '@/lib/materials'
import { workFileFor } from '@/lib/work-files'

export const dynamic = 'force-dynamic'

/** GET — a photo or file attached to homework. */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ success: false, message: 'Требуется вход' }, { status: 401 })
    return fileResponse(await workFileFor((await params).id, session.user.id))
  } catch (error) {
    console.error('[work-files GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось открыть файл' }, { status: 500 })
  }
}
