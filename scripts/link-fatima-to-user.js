// Связать студента Фатима Нурланбекова (BJ-0001) с существующим User
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function linkFatimaToUser() {
  console.log('🔗 Связывание студента с User...\n')

  try {
    // Найдем студента Фатима с кодом BJ-0001 (у неё есть оценки и значки)
    const fatimaStudent = await prisma.student.findFirst({
      where: {
        studentCode: 'BJ-0001',
        firstName: 'Фатима'
      }
    })

    if (!fatimaStudent) {
      console.log('❌ Студент Фатима (BJ-0001) не найден')
      return
    }

    console.log(`✅ Найден студент: ${fatimaStudent.lastName} ${fatimaStudent.firstName}`)
    console.log(`   ID: ${fatimaStudent.id}`)
    console.log(`   Код: ${fatimaStudent.studentCode}`)
    console.log(`   User ID: ${fatimaStudent.userId || 'НЕТ'}`)

    // Найдем существующего User с email fatimanurlanbekova222@gmail.com
    const user = await prisma.user.findUnique({
      where: {
        email: 'fatimanurlanbekova222@gmail.com'
      }
    })

    if (!user) {
      console.log('❌ User с email fatimanurlanbekova222@gmail.com не найден')
      return
    }

    console.log(`\n✅ Найден User:`)
    console.log(`   ID: ${user.id}`)
    console.log(`   Email: ${user.email}`)
    console.log(`   Name: ${user.name}`)

    // Проверим, не связан ли этот User уже с другим студентом
    const existingStudent = await prisma.student.findUnique({
      where: { userId: user.id }
    })

    if (existingStudent && existingStudent.id !== fatimaStudent.id) {
      console.log(`\n⚠️  User уже связан с другим студентом:`)
      console.log(`   ${existingStudent.lastName} ${existingStudent.firstName} (${existingStudent.studentCode})`)
      console.log('\n   Сначала отвяжем старого студента...')
      
      await prisma.student.update({
        where: { id: existingStudent.id },
        data: { userId: null }
      })
      
      console.log(`   ✅ Студент ${existingStudent.studentCode} отвязан`)
    }

    // Связываем
    await prisma.student.update({
      where: { id: fatimaStudent.id },
      data: { userId: user.id }
    })

    console.log(`\n✅ УСПЕШНО! Студент связан с User`)
    console.log(`\n📧 Теперь можно войти:`)
    console.log(`   Email: ${user.email}`)
    console.log(`   URL: http://localhost:3000/auth/login`)
    console.log(`\n📊 Доступные страницы:`)
    console.log(`   - http://localhost:3000/ru/progress (оценки)`)
    console.log(`   - http://localhost:3000/ru/achievements (значки)`)
    console.log(`   - http://localhost:3000/ru/schedule (расписание)`)

  } catch (error) {
    console.error('❌ Ошибка:', error)
  } finally {
    await prisma.$disconnect()
  }
}

linkFatimaToUser()
