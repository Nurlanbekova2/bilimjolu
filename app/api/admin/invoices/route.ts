import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET: Получить список счетов
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where: any = {}
    if (status) {
      where.status = status
    }

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            studentCode: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    const formattedInvoices = invoices.map(inv => ({
      id: inv.id,
      studentId: inv.studentId,
      studentName: `${inv.student.lastName} ${inv.student.firstName}`,
      amount: Number(inv.amount),
      description: inv.description,
      dueDate: inv.dueDate.toISOString(),
      status: inv.status,
      createdAt: inv.createdAt.toISOString(),
      paidAt: inv.paidAt?.toISOString(),
    }))

    return NextResponse.json({
      success: true,
      invoices: formattedInvoices,
    })
  } catch (error) {
    console.error('Error fetching invoices:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка получения счетов' },
      { status: 500 }
    )
  }
}

// POST: Создать счета для учеников
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentIds, amount, description, dueDate } = body

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Укажите учеников' },
        { status: 400 }
      )
    }

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { success: false, message: 'Укажите корректную сумму' },
        { status: 400 }
      )
    }

    if (!description) {
      return NextResponse.json(
        { success: false, message: 'Укажите описание' },
        { status: 400 }
      )
    }

    if (!dueDate) {
      return NextResponse.json(
        { success: false, message: 'Укажите срок оплаты' },
        { status: 400 }
      )
    }

    // Создаем счета для каждого ученика
    const invoices = await prisma.$transaction(
      studentIds.map(studentId =>
        prisma.invoice.create({
          data: {
            studentId,
            amount,
            description,
            dueDate: new Date(dueDate),
            status: 'pending',
          },
        })
      )
    )

    return NextResponse.json({
      success: true,
      created: invoices.length,
      message: `Создано ${invoices.length} счетов`,
    })
  } catch (error) {
    console.error('Error creating invoices:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка создания счетов' },
      { status: 500 }
    )
  }
}
