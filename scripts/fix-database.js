/**
 * Исправление базы данных - создание значков и тестовых данных
 */

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function fixDatabase() {
  console.log('🔧 Исправление базы данных...\n')

  try {
    // 1. Создаем значки
    console.log('1️⃣  Создание значков достижений...')
    
    const badges = [
      {
        name: { ru: 'Отличник', kg: 'Мыкты окуучу', en: 'Excellent Student' },
        description: { ru: 'За отличную учебу', kg: 'Мыкты окуу үчүн', en: 'For excellent studies' },
        icon: '🏆',
        color: '#FFD700',
        sortOrder: 1,
        isActive: true
      },
      {
        name: { ru: 'Знаток математики', kg: 'Математика билгичи', en: 'Math Expert' },
        description: { ru: 'Отлично знает математику', kg: 'Математиканы мыкты билет', en: 'Excellent in math' },
        icon: '📐',
        color: '#4A90E2',
        sortOrder: 2,
        isActive: true
      },
      {
        name: { ru: 'Любитель чтения', kg: 'Окууну сүйгөн', en: 'Book Lover' },
        description: { ru: 'Прочитал много книг', kg: 'Көп китеп окуду', en: 'Read many books' },
        icon: '📚',
        color: '#E74C3C',
        sortOrder: 3,
        isActive: true
      },
      {
        name: { ru: 'Звезда спорта', kg: 'Спорт жылдызы', en: 'Sports Star' },
        description: { ru: 'Активный участник спортивных мероприятий', kg: 'Спорттук иш-чараларга активдүү катышуучу', en: 'Active in sports events' },
        icon: '⚽',
        color: '#27AE60',
        sortOrder: 4,
        isActive: true
      },
      {
        name: { ru: 'Творческая личность', kg: 'Чыгармачыл инсан', en: 'Creative Person' },
        description: { ru: 'За творческие достижения', kg: 'Чыгармачыл жетишкендиктер үчүн', en: 'For creative achievements' },
        icon: '🎨',
        color: '#9B59B6',
        sortOrder: 5,
        isActive: true
      },
      {
        name: { ru: 'Лидер класса', kg: 'Класстын лидери', en: 'Class Leader' },
        description: { ru: 'Помогает одноклассникам', kg: 'Классташтарына жардам берет', en: 'Helps classmates' },
        icon: '👑',
        color: '#F39C12',
        sortOrder: 6,
        isActive: true
      },
      {
        name: { ru: 'Прилежный ученик', kg: 'Тырыш окуучу', en: 'Diligent Student' },
        description: { ru: 'Всегда выполняет задания вовремя', kg: 'Дайыма тапшырмаларды убагында аткарат', en: 'Always completes assignments on time' },
        icon: '⭐',
        color: '#16A34A',
        sortOrder: 7,
        isActive: true
      },
      {
        name: { ru: 'Любознательный', kg: 'Кызыкчыл', en: 'Curious' },
        description: { ru: 'Задает много вопросов', kg: 'Көп суроо берет', en: 'Asks many questions' },
        icon: '🤔',
        color: '#8B5CF6',
        sortOrder: 8,
        isActive: true
      }
    ]

    for (const badge of badges) {
      const existing = await prisma.badge.findFirst({
        where: {
          name: { equals: badge.name }
        }
      })

      if (!existing) {
        await prisma.badge.create({ data: badge })
        console.log(`   ✅ Создан значок: ${badge.name.ru}`)
      } else {
        console.log(`   ⏭️  Пропущен (уже есть): ${badge.name.ru}`)
      }
    }

    console.log()

    // 2. Проверяем количество значков
    const badgeCount = await prisma.badge.count()
    console.log(`2️⃣  Всего значков в базе: ${badgeCount}`)
    console.log()

    // 3. Выводим статистику студентов
    console.log('3️⃣  Статистика студентов:')
    const students = await prisma.student.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        experiencePoints: true,
        userId: true,
        classEnrollments: {
          where: { status: 'active' },
          select: {
            class: { select: { name: true } }
          }
        }
      }
    })

    students.forEach((s, i) => {
      const className = s.classEnrollments[0]?.class?.name || '—'
      const userStatus = s.userId ? '✅ Linked' : '⚠️  Not linked'
      console.log(`   ${i + 1}. ${s.firstName} ${s.lastName} - ${className} - ${s.experiencePoints} XP - ${userStatus}`)
    })

    console.log()
    console.log('═══════════════════════════════════════')
    console.log('✅ БАЗА ДАННЫХ ИСПРАВЛЕНА!')
    console.log('═══════════════════════════════════════')
    console.log()
    console.log(`📊 Итоги:`)
    console.log(`   - Значков создано: ${badgeCount}`)
    console.log(`   - Студентов: ${students.length}`)
    console.log(`   - Студентов с User: ${students.filter(s => s.userId).length}`)
    console.log()

    if (students.filter(s => !s.userId).length > 0) {
      console.log('💡 Для полной работы кабинета ученика:')
      console.log('   1. Студент должен войти через Google OAuth')
      console.log('   2. Это создаст User запись')
      console.log('   3. Admin должен связать Student.userId = User.id')
      console.log()
    }

  } catch (error) {
    console.error('❌ ОШИБКА:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

fixDatabase()
