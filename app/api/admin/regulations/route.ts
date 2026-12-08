import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET - получить регламенты
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const classId = searchParams.get('classId')

    const where: any = {}
    if (category) where.category = category
    if (classId) where.classId = classId

    const regulations = await prisma.schoolRegulation.findMany({
      where,
      include: {
        class: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    const rules = regulations.map((reg) => ({
      id: reg.id,
      title: reg.title,
      description: reg.description,
      category: reg.category,
      severity: reg.severity,
      isActive: reg.isActive,
      classId: reg.classId,
      className: reg.class?.name,
      createdAt: reg.createdAt.toISOString(),
    }))

    return NextResponse.json({
      success: true,
      rules,
    })
  } catch (error) {
    console.error('Error fetching regulations:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка получения регламентов' },
      { status: 500 }
    )
  }
}

// POST - создать регламент
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, category, severity, isActive, classId } = body

    if (!title || !description || !category || !severity) {
      return NextResponse.json(
        { success: false, message: 'Не все обязательные поля заполнены' },
        { status: 400 }
      )
    }

    const regulation = await prisma.schoolRegulation.create({
      data: {
        title,
        description,
        category,
        severity,
        isActive: isActive ?? true,
        classId: classId || null,
      },
      include: {
        class: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      rule: {
        id: regulation.id,
        title: regulation.title,
        description: regulation.description,
        category: regulation.category,
        severity: regulation.severity,
        isActive: regulation.isActive,
        classId: regulation.classId,
        className: regulation.class?.name,
        createdAt: regulation.createdAt.toISOString(),
      },
    })
  } catch (error) {
    console.error('Error creating regulation:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка создания регламента' },
      { status: 500 }
    )
  }
}

// PUT - обновить регламент
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, title, description, category, severity, isActive, classId } = body

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID не указан' },
        { status: 400 }
      )
    }

    const regulation = await prisma.schoolRegulation.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(category !== undefined && { category }),
        ...(severity !== undefined && { severity }),
        ...(isActive !== undefined && { isActive }),
        classId: classId === '' ? null : classId,
      },
      include: {
        class: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      rule: {
        id: regulation.id,
        title: regulation.title,
        description: regulation.description,
        category: regulation.category,
        severity: regulation.severity,
        isActive: regulation.isActive,
        classId: regulation.classId,
        className: regulation.class?.name,
        createdAt: regulation.createdAt.toISOString(),
      },
    })
  } catch (error) {
    console.error('Error updating regulation:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка обновления регламента' },
      { status: 500 }
    )
  }
}

// DELETE - удалить регламент
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID не указан' },
        { status: 400 }
      )
    }

    await prisma.schoolRegulation.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting regulation:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка удаления регламента' },
      { status: 500 }
    )
  }
}
