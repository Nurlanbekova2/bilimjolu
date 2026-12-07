import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/student/regulations
 * Возвращает правила и регламенты школы для учеников
 */
export async function GET() {
  const session = await auth()
  
  if (!session?.user?.id) {
    return NextResponse.json({ 
      success: false, 
      message: 'Не авторизован' 
    }, { status: 401 })
  }

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    })

    if (!student) {
      return NextResponse.json({ 
        success: false, 
        message: 'Профиль ученика не найден' 
      }, { status: 404 })
    }

    // Получаем активные объявления категории "rules" или "regulations"
    const regulations = await prisma.post.findMany({
      where: {
        category: 'announcements',
        status: 'published',
        // Можно добавить специальный тег для регламентов
      },
      select: {
        id: true,
        title: true,
        body: true,
        isFeatured: true,
        publishedAt: true,
        createdAt: true,
      },
      orderBy: {
        publishedAt: 'desc',
      },
      take: 20,
    })

    // Статические правила школы (можно вынести в БД позже)
    const staticRules = [
      {
        id: 'rule-1',
        title: { ru: 'Дресс-код', kg: 'Кийим коду', en: 'Dress Code' },
        content: { 
          ru: 'Учащиеся должны носить школьную форму в течение всего учебного дня. Форма должна быть чистой и опрятной.',
          kg: 'Окуучулар окуу күнүнүн бүтүндөй мектеп формасын кийүүгө тийиш. Форма таза жана тартиптүү болушу керек.',
          en: 'Students must wear school uniform throughout the school day. Uniform must be clean and neat.'
        },
        icon: 'shirt',
        category: 'behavior',
      },
      {
        id: 'rule-2',
        title: { ru: 'Посещаемость', kg: 'Катышуу', en: 'Attendance' },
        content: { 
          ru: 'Опоздания и пропуски без уважительной причины не допускаются. При отсутствии необходимо предоставить справку.',
          kg: 'Себепсиз кечигүү жана сабактан калуу тыюу салынат. Жокто справка берүү керек.',
          en: 'Tardiness and absences without valid reason are not allowed. Medical certificate required when absent.'
        },
        icon: 'clock',
        category: 'attendance',
      },
      {
        id: 'rule-3',
        title: { ru: 'Поведение', kg: 'Жүрүм-турум', en: 'Behavior' },
        content: { 
          ru: 'Уважительное отношение к учителям, сотрудникам и другим ученикам обязательно. Буллинг и агрессия строго запрещены.',
          kg: 'Мугалимдерге, кызматкерлерге жана башка окуучуларга сыйлуу мамиле милдеттүү. Буллинг жана агрессия катуу тыюу салынат.',
          en: 'Respectful treatment of teachers, staff, and other students is mandatory. Bullying and aggression are strictly prohibited.'
        },
        icon: 'users',
        category: 'behavior',
      },
      {
        id: 'rule-4',
        title: { ru: 'Мобильные устройства', kg: 'Мобилдик түзүлүштөр', en: 'Mobile Devices' },
        content: { 
          ru: 'Использование мобильных телефонов во время уроков запрещено. Телефоны должны быть выключены или в беззвучном режиме.',
          kg: 'Сабак учурунда мобилдик телефондорду колдонуу тыюу салынат. Телефондор өчүрүлгөн же үнсүз режимде болушу керек.',
          en: 'Use of mobile phones during lessons is prohibited. Phones must be turned off or on silent mode.'
        },
        icon: 'smartphone',
        category: 'behavior',
      },
      {
        id: 'rule-5',
        title: { ru: 'Домашние задания', kg: 'Үй тапшырмалары', en: 'Homework' },
        content: { 
          ru: 'Домашние задания должны выполняться вовремя. Систематическое невыполнение приведет к снижению оценок.',
          kg: 'Үй тапшырмалары өз убагында аткарылышы керек. Системалуу аткарбоо баанын төмөндөтөт.',
          en: 'Homework must be completed on time. Systematic non-completion will result in lower grades.'
        },
        icon: 'book-open',
        category: 'academic',
      },
      {
        id: 'rule-6',
        title: { ru: 'Безопасность', kg: 'Коопсуздук', en: 'Safety' },
        content: { 
          ru: 'Запрещено приносить опасные предметы в школу. Соблюдайте правила пожарной безопасности и эвакуации.',
          kg: 'Мектепке коркунучтуу буюмдарды алып келүү тыюу салынат. Өрт коопсуздугу жана эвакуация эрежелерин сактаңыз.',
          en: 'Bringing dangerous items to school is prohibited. Follow fire safety and evacuation rules.'
        },
        icon: 'shield',
        category: 'safety',
      },
    ]

    return NextResponse.json({
      success: true,
      regulations: staticRules,
      announcements: regulations,
      total: staticRules.length + regulations.length,
    })
  } catch (err) {
    console.error('[student/regulations GET]', err)
    return NextResponse.json({ 
      success: false, 
      message: 'Ошибка сервера' 
    }, { status: 500 })
  }
}
