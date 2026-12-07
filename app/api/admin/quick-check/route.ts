import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const counts = {
      students: await prisma.student.count(),
      classes: await prisma.class.count(),
      subjects: await prisma.subject.count(),
      employees: await prisma.employee.count({ where: { isTeacher: true } }),
      academicYears: await prisma.academicYear.count(),
      academicTerms: await prisma.academicTerm.count(),
      grades: await prisma.grade.count(),
      classSubjects: await prisma.classSubject.count(),
    }

    const issues: string[] = []

    if (counts.students === 0) {
      issues.push('Нет учеников - создайте учеников в /admin/students')
    }

    if (counts.classes === 0) {
      issues.push('Нет классов - создайте классы в /admin/classes')
    }

    if (counts.subjects === 0) {
      issues.push('Нет предметов - создайте предметы в /admin/subjects')
    }

    if (counts.employees === 0) {
      issues.push('Нет учителей - создайте сотрудников с isTeacher=true в /admin/employees')
    }

    if (counts.academicYears === 0) {
      issues.push('Нет учебных годов - создайте учебный год в /admin/academic-years')
    }

    if (counts.academicTerms === 0) {
      issues.push('Нет четвертей - создайте четверти в учебном году')
    }

    if (counts.classSubjects === 0 && counts.classes > 0 && counts.subjects > 0) {
      issues.push('Нет связей класс-предмет - добавьте предметы к классам в /admin/schedule')
    }

    return NextResponse.json({
      success: true,
      counts,
      issues,
    })
  } catch (error) {
    console.error('Quick check error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 })
  }
}
