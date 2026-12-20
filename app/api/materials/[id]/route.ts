import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { FILE_TYPE, decodeFile } from '@/lib/material-file'
import { getCurrentStudent } from '@/lib/student'
import { requireActiveTeacher } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

/** GET — download a material's file: only for the students of its class and the teacher of its subject. */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const me = await getCurrentStudent()
    const classId = me.status === 'ok' ? me.class?.id : undefined
    const teacher = classId ? null : await requireActiveTeacher()
    if (teacher && 'response' in teacher) return teacher.response

    const row = await prisma.learningMaterial.findFirst({
      where: { id, materialType: FILE_TYPE, classSubject: teacher ? { teacherId: teacher.employee.id } : { classId } },
      select: { externalUrl: true },
    })
    const file = row?.externalUrl ? decodeFile(row.externalUrl) : null
    if (!file) return NextResponse.json({ success: false, message: 'Файл не найден' }, { status: 404 })
    const inline = file.mime === 'application/pdf' || file.mime.startsWith('image/') || file.mime.startsWith('audio/')
    return new NextResponse(new Uint8Array(file.bytes), {
      headers: {
        'Content-Type': file.mime, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store',
        'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(file.name).replace(/['()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`,
      },
    })
  } catch (error) {
    console.error('[materials GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось открыть файл' }, { status: 500 })
  }
}
