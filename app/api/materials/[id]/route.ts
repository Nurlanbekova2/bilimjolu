import { NextRequest, NextResponse } from 'next/server'
import { materialFile, studentMaterials, teacherMaterials } from '@/lib/materials'
import { getCurrentStudent } from '@/lib/student'
import { requireActiveTeacher } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

/** GET — download a material's file: only for students and teachers who see the material in their cabinet. */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const me = await getCurrentStudent()
    if (me.status === 'ok' && me.class) {
      const asStudent = await materialFile(id, studentMaterials(me.class.id))
      if (asStudent.ok) return asStudent
    }
    // An account can be both: a material of the teacher's other class is still theirs.
    const teacher = await requireActiveTeacher()
    if ('response' in teacher) return teacher.response
    return await materialFile(id, teacherMaterials(teacher.employee.id, teacher.userId))
  } catch (error) {
    console.error('[materials GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось открыть файл' }, { status: 500 })
  }
}
