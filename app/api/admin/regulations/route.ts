import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Временная таблица для регламентов (можно позже добавить в schema.prisma)
// Пока используем хранилище в памяти как пример
// В реальном приложении нужно создать модель RegulationRule в Prisma

let regulations: Array<{
  id: string
  title: string
  description: string
  category: string
  severity: 'info' | 'warning' | 'critical'
  isActive: boolean
  createdAt: string
}> = [
  {
    id: '1',
    title: 'Обязательное посещение занятий',
    description: 'Все ученики обязаны посещать занятия согласно расписанию. Пропуски допускаются только по уважительным причинам (болезнь, семейные обстоятельства) при наличии документов.',
    category: 'attendance',
    severity: 'critical',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Школьная форма',
    description: 'Ученики должны приходить в школу в установленной школьной форме. Одежда должна быть чистой и опрятной.',
    category: 'uniform',
    severity: 'warning',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Выполнение домашних заданий',
    description: 'Домашние задания должны выполняться в срок. Систематическое невыполнение заданий влечет за собой беседу с родителями.',
    category: 'homework',
    severity: 'warning',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') || ''

    const filtered = category
      ? regulations.filter(r => r.category === category)
      : regulations

    return NextResponse.json({
      success: true,
      rules: filtered,
    })
  } catch (error) {
    console.error('Error fetching regulations:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка получения регламентов' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, category, severity, isActive } = body

    if (!title || !description || !category || !severity) {
      return NextResponse.json(
        { success: false, message: 'Не все обязательные поля заполнены' },
        { status: 400 }
      )
    }

    const newRule = {
      id: Date.now().toString(),
      title,
      description,
      category,
      severity,
      isActive: isActive ?? true,
      createdAt: new Date().toISOString(),
    }

    regulations.push(newRule)

    return NextResponse.json({
      success: true,
      rule: newRule,
    })
  } catch (error) {
    console.error('Error creating regulation:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка создания регламента' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, title, description, category, severity, isActive } = body

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID не указан' },
        { status: 400 }
      )
    }

    const index = regulations.findIndex(r => r.id === id)
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Регламент не найден' },
        { status: 404 }
      )
    }

    regulations[index] = {
      ...regulations[index],
      ...(title && { title }),
      ...(description && { description }),
      ...(category && { category }),
      ...(severity && { severity }),
      isActive: isActive ?? regulations[index].isActive,
    }

    return NextResponse.json({
      success: true,
      rule: regulations[index],
    })
  } catch (error) {
    console.error('Error updating regulation:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка обновления регламента' },
      { status: 500 }
    )
  }
}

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

    regulations = regulations.filter(r => r.id !== id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting regulation:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка удаления регламента' },
      { status: 500 }
    )
  }
}
