import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const classId = searchParams.get('classId')

    const materials = await prisma.learningMaterial.findMany({
      where: classId ? { classSubject: { classId } } : {},
      orderBy: { createdAt: 'desc' },
      // Not externalUrl: for attached files it holds the whole file.
      select: {
        id: true, title: true, materialType: true, description: true, isOfflineCacheable: true, createdAt: true,
        classSubject: {
          include: {
            subject: { select: { name: true, code: true } },
            class:   { select: { id: true, name: true } },
          },
        },
        author: { select: { id: true, employee: { select: { firstName: true, lastName: true } } } },
      },
      take: 200,
    })

    const result = materials.map((m) => ({
      id: m.id,
      title: m.title,
      materialType: m.materialType,
      description: m.description,
      isPublished: !m.isOfflineCacheable, // LearningMaterial has no isPublished — use createdAt presence
      createdAt: m.createdAt,
      class: m.classSubject ? m.classSubject.class : null,
      subject: m.classSubject
        ? (typeof m.classSubject.subject.name === 'object'
            ? ((m.classSubject.subject.name as Record<string, string>).ru ?? '')
            : String(m.classSubject.subject.name))
        : '—',
      author: m.author?.employee
        ? `${m.author.employee.lastName} ${m.author.employee.firstName}`
        : 'Неизвестно',
    }))

    return NextResponse.json({ success: true, materials: result, total: result.length })
  } catch (err) {
    console.error('[admin/materials GET]', err)
    return NextResponse.json({ success: false, materials: [], total: 0 }, { status: 500 })
  }
}
