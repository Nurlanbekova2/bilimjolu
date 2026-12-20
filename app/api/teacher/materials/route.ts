import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { WORK_TYPE } from '@/lib/material-file'
import { createMaterial, listMaterials, teacherMaterials } from '@/lib/materials'
import { langParam, requireActiveTeacher } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

/** GET — materials of the teacher's classes and of the whole school, the director's included. */
export async function GET(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const rows = await listMaterials(teacherMaterials(access.employee.id, access.userId), langParam(request.url))
    return NextResponse.json({ success: true, materials: rows.map(({ authorUserId, ...m }) => ({ ...m, mine: authorUserId === access.userId })) })
  } catch (error) {
    console.error('[teacher/materials GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить материалы' }, { status: 500 })
  }
}

/** POST — for one of the teacher's classes or for the whole school. */
export async function POST(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    return await createMaterial(request, access.userId, access.employee.id)
  } catch (error) {
    console.error('[teacher/materials POST]', error)
    return NextResponse.json({ success: false, message: 'Не удалось сохранить материал' }, { status: 500 })
  }
}

/** DELETE ?id= — a teacher removes only what they added themselves. */
export async function DELETE(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const id = new URL(request.url).searchParams.get('id') ?? ''
    const removed = await prisma.learningMaterial.deleteMany({ where: { id, authorUserId: access.userId, materialType: { not: WORK_TYPE } } })
    if (removed.count !== 1) return NextResponse.json({ success: false, message: 'Удалить можно только свой материал' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[teacher/materials DELETE]', error)
    return NextResponse.json({ success: false, message: 'Не удалось удалить материал' }, { status: 500 })
  }
}
