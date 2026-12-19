import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText } from '@/lib/content'
import { SCHOOL_RULES } from '@/lib/school-rules'
import { langParam, requireActiveTeacher, teacherClassIds } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

/**
 * GET — school regulations for the teacher: rules the administration published
 * for the whole school or for the teacher's classes, plus the general school rules.
 */
export async function GET(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const lang = langParam(request.url)
    const classIds = await teacherClassIds(access.employee.id)

    const regulations = await prisma.schoolRegulation.findMany({
      where: { isActive: true, OR: [{ classId: null }, { classId: { in: classIds } }] },
      include: { class: { select: { name: true } } },
      orderBy: [{ createdAt: 'desc' }],
    })
    const severityRank: Record<string, number> = { critical: 0, warning: 1, info: 2 }

    return NextResponse.json({
      success: true,
      regulations: regulations
        .map(r => ({
          id: r.id,
          title: r.title,
          description: r.description,
          category: r.category,
          severity: r.severity,
          className: r.class?.name ?? null,
          updatedAt: r.updatedAt.toISOString(),
        }))
        .sort((a, b) => (severityRank[a.severity] ?? 3) - (severityRank[b.severity] ?? 3)),
      schoolRules: SCHOOL_RULES.map(rule => ({
        id: rule.id,
        title: pickText(rule.title, lang),
        description: pickText(rule.content, lang),
        category: rule.category,
      })),
    })
  } catch (error) {
    console.error('[teacher/regulations GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить регламент' }, { status: 500 })
  }
}
