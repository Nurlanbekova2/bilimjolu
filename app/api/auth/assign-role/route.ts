import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

const roleNames: Record<string, { ru: string; kg: string; en: string }> = {
  student: { ru: 'Ученик', kg: 'Окуучу', en: 'Student' },
  teacher: { ru: 'Учитель', kg: 'Мугалим', en: 'Teacher' },
  guest: { ru: 'Гость', kg: 'Конок', en: 'Guest' },
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { role } = await request.json()

    if (!role || !['student', 'teacher', 'guest'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
    }

    const userId = session.user.id

    // Ensure role exists in database
    const dbRole = await prisma.role.upsert({
      where: { code: role },
      update: {},
      create: {
        code: role,
        name: roleNames[role],
        isSystem: true,
      },
    })

    // Check if user already has this role
    const existingUserRole = await prisma.userRole.findFirst({
      where: {
        userId,
        roleId: dbRole.id,
      },
    })

    if (!existingUserRole) {
      // Assign role to user
      await prisma.userRole.create({
        data: {
          userId,
          roleId: dbRole.id,
        },
      })
    }

    // If student or teacher, create corresponding profile
    if (role === 'student') {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true },
      })

      if (user?.email) {
        // Check if student profile already exists
        const existingStudent = await prisma.student.findFirst({
          where: { userId },
        })

        if (!existingStudent) {
          // Get active academic year
          const academicYear = await prisma.academicYear.findFirst({
            where: { status: 'active' },
            orderBy: { startDate: 'desc' },
          })

          if (academicYear) {
            // Create student profile
            await prisma.student.create({
              data: {
                firstName: user.email.split('@')[0],
                lastName: 'Студент',
                birthDate: new Date('2010-01-01'),
                gender: 'other',
                admissionDate: new Date(),
                status: 'active',
                userId,
                notes: JSON.stringify({ studentEmail: user.email }),
              },
            })
          }
        }
      }
    } else if (role === 'teacher') {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true },
      })

      if (user?.email) {
        // Check if employee profile already exists
        const existingEmployee = await prisma.employee.findFirst({
          where: { userId },
        })

        if (!existingEmployee) {
          // Create teacher profile
          await prisma.employee.create({
            data: {
              firstName: user.email.split('@')[0],
              lastName: 'Учитель',
              birthDate: new Date('1990-01-01'),
              gender: 'other',
              hireDate: new Date(),
              isTeacher: true,
              status: 'active',
              userId,
              address: JSON.stringify({ email: user.email }),
            },
          })
        }
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Role assignment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
