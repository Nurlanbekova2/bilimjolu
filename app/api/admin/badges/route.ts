import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { toLocalizedText, isBadgeIcon, isHexColor } from '@/lib/content'

export const dynamic = 'force-dynamic'
function parseBadge(b: Record<string, unknown>) {
  return {
    name: toLocalizedText(b.name),
    description: toLocalizedText(b.description),
    icon: isBadgeIcon(b.icon) ? b.icon : 'star',
    color: isHexColor(b.color) ? b.color : '#334155',
    isActive: b.isActive !== false,
  }
}

/** GET — значки и сколько учеников их получили */
export async function GET() {
  try {
    const badges = await prisma.badge.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: { _count: { select: { awards: true } } },
    })
    return NextResponse.json({
      success: true,
      badges: badges.map((b) => {
        // Преобразуем JSON name в текст для отображения
        const nameObj = b.name as any
        const displayName = typeof nameObj === 'object' && nameObj !== null
          ? (nameObj.ru || nameObj.kg || nameObj.en || 'Значок')
          : String(b.name)
        
        return {
          id: b.id, 
          name: displayName, 
          nameJson: b.name, // Сохраняем оригинальный JSON
          description: b.description, 
          icon: b.icon, 
          color: b.color,
          isActive: b.isActive, 
          awardedCount: b._count.awards,
        }
      }),
    })
  } catch (err) {
    console.error('[admin/badges GET]', err)
    return NextResponse.json({ success: false, badges: [] }, { status: 500 })
  }
}

/** POST { name: {ru,kg,en}, description?, icon, color } */
export async function POST(req: NextRequest) {
  try {
    const { name, description, ...rest } = parseBadge(await req.json())
    if (!name) return NextResponse.json({ success: false, message: 'Укажите название (рус.)' }, { status: 400 })
    const count = await prisma.badge.count()
    const badge = await prisma.badge.create({
      data: { name, ...(description ? { description } : {}), ...rest, sortOrder: count },
    })
    return NextResponse.json({ success: true, id: badge.id })
  } catch (err) {
    console.error('[admin/badges POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при сохранении' }, { status: 500 })
  }
}

/** PUT { id, ...поля } */
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const id = typeof body.id === 'string' ? body.id : ''
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    const { name, description, ...rest } = parseBadge(body)
    if (!name) return NextResponse.json({ success: false, message: 'Укажите название (рус.)' }, { status: 400 })
    await prisma.badge.update({
      where: { id },
      data: { name, description: description ?? undefined, ...rest },
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/badges PUT]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при сохранении' }, { status: 500 })
  }
}

/** DELETE ?id= (снимает значок у всех учеников) */
export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    await prisma.badge.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/badges DELETE]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при удалении' }, { status: 500 })
  }
}
