import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { adminAuthorId } from '@/lib/admin-author'
import { WORK_TYPE } from '@/lib/material-file'
import { createMaterial, listMaterials } from '@/lib/materials'

export const dynamic = 'force-dynamic'

/** GET — every material in the school, whoever added it. */
export async function GET() {
  try {
    return NextResponse.json({ success: true, materials: await listMaterials({}, 'ru', '/api/admin/materials') })
  } catch (err) {
    console.error('[admin/materials GET]', err)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить материалы', materials: [] }, { status: 500 })
  }
}

/** POST — for any class and subject, or for the whole school. */
export async function POST(req: NextRequest) {
  try {
    return await createMaterial(req, await adminAuthorId())
  } catch (err) {
    console.error('[admin/materials POST]', err)
    return NextResponse.json({ success: false, message: 'Не удалось сохранить материал' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const removed = await prisma.learningMaterial.deleteMany({ where: { id: req.nextUrl.searchParams.get('id') ?? '', materialType: { not: WORK_TYPE } } })
    if (removed.count !== 1) return NextResponse.json({ success: false, message: 'Материал не найден' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/materials DELETE]', err)
    return NextResponse.json({ success: false, message: 'Не удалось удалить материал' }, { status: 500 })
  }
}
