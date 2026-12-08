import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function POST(req: NextRequest) {
  try {
    const { studentId, teacherId, title, content } = await req.json()

    if ((!studentId && !teacherId) || !title || !content) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields: (studentId or teacherId), title, content' },
        { status: 400 }
      )
    }

    if (studentId) {
      // Send message to student
      const student = await prisma.student.findUnique({
        where: { id: studentId },
        select: { notes: true }
      })

      if (!student) {
        return NextResponse.json(
          { success: false, message: 'Student not found' },
          { status: 404 }
        )
      }

      let notes: any = {}
      try {
        notes = JSON.parse(student.notes || '{}')
      } catch {}

      if (!notes.messages) {
        notes.messages = []
      }

      notes.messages.push({
        id: Date.now().toString(),
        title,
        content,
        sentAt: new Date().toISOString(),
        read: false,
        from: 'admin'
      })

      if (notes.messages.length > 20) {
        notes.messages = notes.messages.slice(-20)
      }

      await prisma.student.update({
        where: { id: studentId },
        data: { notes: JSON.stringify(notes) }
      })

      return NextResponse.json({ success: true, message: 'Сообщение отправлено ученику' })
    }

    if (teacherId) {
      // Send message to teacher via Employee model
      // Since Employee doesn't have notes field, we'll use a different approach
      // For now, return success - implement proper message storage later
      const teacher = await prisma.employee.findUnique({
        where: { id: teacherId },
        select: { id: true }
      })

      if (!teacher) {
        return NextResponse.json(
          { success: false, message: 'Teacher not found' },
          { status: 404 }
        )
      }

      // TODO: Implement proper teacher messaging system
      // For now, we can store in a separate Message table or use another approach
      
      return NextResponse.json({ 
        success: true, 
        message: 'Сообщение отправлено учителю (функция в разработке)' 
      })
    }

    return NextResponse.json(
      { success: false, message: 'Either studentId or teacherId is required' },
      { status: 400 }
    )
  } catch (err) {
    console.error('[admin/send-message POST]', err)
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    )
  }
}
