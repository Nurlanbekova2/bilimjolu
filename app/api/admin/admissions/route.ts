import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')

    const apps = await prisma.admissionApplication.findMany({
      where: status ? { status } : {},
      orderBy: { createdAt: 'desc' },
    })

    const result = apps.map((a) => ({
      id: a.id,
      applicationNumber: a.applicationNumber,
      studentName: `${a.studentLastName} ${a.studentFirstName}${a.studentMiddleName ? ' ' + a.studentMiddleName : ''}`,
      studentBirthDate: a.studentBirthDate,
      studentGender: a.studentGender,
      targetGradeLevel: a.targetGradeLevel,
      status: a.status,
      createdAt: a.createdAt,
      examOrInterviewAt: a.examOrInterviewAt,
      parentFullName: a.parentFullName,
      parentPhone: a.parentPhone,
      parentEmail: a.parentEmail,
      comment: a.comment,
      decisionNotes: a.decisionNotes,
      academicYearId: a.academicYearId,
      enrolledStudentId: a.enrolledStudentId,
    }))

    const stats = {
      total: result.length,
      new:      result.filter(r => r.status === 'new').length,
      approved: result.filter(r => r.status === 'approved').length,
      rejected: result.filter(r => r.status === 'rejected').length,
    }

    return NextResponse.json({ success: true, applications: result, total: result.length, stats })
  } catch (err) {
    console.error('[admin/admissions GET]', err)
    return NextResponse.json({ success: false, applications: [], total: 0 }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { id, status, decisionNotes } = body as { id: string; status: string; decisionNotes?: string }
    if (!id || !status) return NextResponse.json({ success: false, message: 'ID и статус обязательны' }, { status: 400 })
    await prisma.admissionApplication.update({
      where: { id },
      data: { status, decisionNotes: decisionNotes || null },
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/admissions PUT]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при обновлении' }, { status: 500 })
  }
}
