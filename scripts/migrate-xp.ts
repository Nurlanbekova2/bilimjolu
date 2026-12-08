/**
 * Миграция XP из поля notes в experiencePoints
 * Запуск: npx ts-node scripts/migrate-xp.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function migrateXP() {
  console.log('🔄 Начинаем миграцию XP...')

  try {
    // Получаем всех студентов с notes
    const students = await prisma.student.findMany({
      where: {
        notes: { not: null }
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        notes: true,
        experiencePoints: true,
      }
    })

    console.log(`📊 Найдено студентов с notes: ${students.length}`)

    let migrated = 0
    let skipped = 0

    for (const student of students) {
      try {
        const notes = JSON.parse(student.notes || '{}')
        const xpFromNotes = notes.xp

        // Если в notes есть XP и experiencePoints = 0, мигрируем
        if (typeof xpFromNotes === 'number' && student.experiencePoints === 0) {
          await prisma.student.update({
            where: { id: student.id },
            data: { experiencePoints: xpFromNotes }
          })

          console.log(`✅ ${student.firstName} ${student.lastName}: ${xpFromNotes} XP`)
          migrated++
        } else {
          skipped++
        }
      } catch (err) {
        console.error(`❌ Ошибка для студента ${student.id}:`, err)
      }
    }

    console.log(`\n✨ Миграция завершена!`)
    console.log(`   Мигрировано: ${migrated}`)
    console.log(`   Пропущено: ${skipped}`)
  } catch (error) {
    console.error('❌ Ошибка миграции:', error)
  } finally {
    await prisma.$disconnect()
  }
}

migrateXP()
