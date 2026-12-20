/**
 * Добавление тестовых данных для демонстрации работы админ-панели
 * Создает реальные оценки, посещаемость и записи о поведении
 */

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('🚀 Добавление тестовых активностей...\n')

  // Получаем активный учебный год
  const activeYear = await prisma.academicYear.findFirst({
    where: { status: 'active' },
  })

  if (!activeYear) {
    console.log('❌ Нет активного учебного года')
    return
  }

  console.log(`✅ Активный учебный год: ${activeYear.name}`)

  // Получаем текущую четверть
  const currentTerm = await prisma.academicTerm.findFirst({
    where: { 
      academicYearId: activeYear.id,
    },
    orderBy: { orderIndex: 'asc' },
  })

  if (!currentTerm) {
    console.log('❌ Нет активной четверти')
    return
  }

  console.log(`✅ Текущая четверть: ${currentTerm.name}\n`)

  // Получаем учеников
  const students = await prisma.student.findMany({
    where: { status: 'active' },
    take: 5,
  })

  console.log(`📚 Найдено учеников: ${students.length}\n`)

  // Получаем учителя (сотрудника) с userId
  const teacher = await prisma.employee.findFirst({
    where: { 
      isTeacher: true,
      status: 'active',
      userId: { not: null },
    },
  })

  if (!teacher || !teacher.userId) {
    console.log('❌ Нет активных учителей с привязанным пользователем')
    return
  }

  console.log(`👨‍🏫 Учитель: ${teacher.name}\n`)

  // Получаем предметы и классы
  const classSubjects = await prisma.classSubject.findMany({
    take: 3,
    include: {
      subject: true,
      class: true,
    },
  })

  if (classSubjects.length === 0) {
    console.log('❌ Нет связей класс-предмет')
    return
  }

  console.log('='.repeat(60))
  console.log('СОЗДАНИЕ АКТИВНОСТЕЙ')
  console.log('='.repeat(60))

  // 1. Создаем уроки на сегодня
  console.log('\n1️⃣ Создание уроков на сегодня...')
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const lessonCount = Math.min(classSubjects.length, 3)
  const lessons = []

  for (let i = 0; i < lessonCount; i++) {
    const startHour = 9 + i
    const startTime = new Date(1970, 0, 1, startHour, 0, 0)
    const endTime = new Date(1970, 0, 1, startHour + 1, 0, 0)

    const lesson = await prisma.lesson.create({
      data: {
        classSubjectId: classSubjects[i].id,
        actualTeacherId: teacher.id,
        lessonDate: today,
        startTime,
        endTime,
        topic: `Урок по ${classSubjects[i].subject.name}`,
        status: 'scheduled',
      },
    })

    lessons.push(lesson)
    console.log(`   ✅ Урок создан: ${classSubjects[i].subject.name} (${classSubjects[i].class.name})`)
  }

  // 2. Создаем оценки за сегодня
  console.log('\n2️⃣ Создание оценок...')
  let gradeCount = 0

  for (const student of students.slice(0, 3)) {
    const classSubject = classSubjects[Math.floor(Math.random() * classSubjects.length)]
    const lesson = lessons.find(l => l.classSubjectId === classSubject.id) || lessons[0]
    
    const grades = [5, 5, 4, 4, 3]
    const grade = grades[Math.floor(Math.random() * grades.length)]

    await prisma.grade.create({
      data: {
        studentId: student.id,
        classSubjectId: classSubject.id,
        lessonId: lesson?.id,
        academicTermId: currentTerm.id,
        gradedBy: teacher.userId,
        gradeType: 'regular',
        valueDisplay: grade.toString(),
        numericValue: grade,
        weight: 1.00,
        gradedAt: new Date(),
      },
    })

    gradeCount++
    console.log(`   ✅ Оценка выставлена: ${student.firstName} ${student.lastName} - ${grade} по ${classSubject.subject.name}`)
  }

  // 3. Создаем записи о посещаемости
  console.log('\n3️⃣ Создание записей о посещаемости...')
  let attendanceCount = 0

  for (const lesson of lessons) {
    const studentsInClass = students.slice(0, Math.min(students.length, 3))
    
    for (const student of studentsInClass) {
      const statuses = ['present', 'present', 'present', 'late', 'absent']
      const status = statuses[Math.floor(Math.random() * statuses.length)]

      await prisma.attendance.create({
        data: {
          lessonId: lesson.id,
          studentId: student.id,
          status,
          lateMinutes: status === 'late' ? 10 : null,
          markedBy: teacher.userId,
        },
      })

      attendanceCount++
      
      if (status !== 'present') {
        console.log(`   ⚠️ ${student.firstName} ${student.lastName} - ${status}`)
      }
    }
  }

  console.log(`   ✅ Создано записей о посещаемости: ${attendanceCount}`)

  // 4. Создаем записи о поведении
  console.log('\n4️⃣ Создание записей о поведении...')
  
  const behaviorNotes = [
    { category: 'positive', title: 'Отличная работа на уроке', description: 'Активно участвовал в дискуссии' },
    { category: 'positive', title: 'Помощь одноклассникам', description: 'Помог решить сложную задачу' },
    { category: 'negative', title: 'Опоздание на урок', description: 'Опоздал на 15 минут без уважительной причины' },
    { category: 'neutral', title: 'Пропуск урока', description: 'Отсутствовал по болезни (справка предоставлена)' },
  ]

  for (let i = 0; i < Math.min(students.length, 3); i++) {
    const note = behaviorNotes[i % behaviorNotes.length]
    
    await prisma.behaviorNote.create({
      data: {
        studentId: students[i].id,
        academicYearId: activeYear.id,
        authorUserId: teacher.userId,
        category: note.category,
        title: note.title,
        description: note.description,
        visibleToParents: true,
      },
    })

    const icon = note.category === 'positive' ? '✅' : note.category === 'negative' ? '⚠️' : '📝'
    console.log(`   ${icon} ${students[i].firstName} ${students[i].lastName}: ${note.title}`)
  }

  // 5. Создаем достижения
  console.log('\n5️⃣ Создание достижений...')
  
  const badges = await prisma.badge.findMany({ take: 2 })
  
  if (badges.length > 0) {
    for (let i = 0; i < Math.min(students.length, 2); i++) {
      const badge = badges[i % badges.length]
      
      // Проверяем, нет ли уже такого значка
      const existing = await prisma.studentBadge.findFirst({
        where: {
          studentId: students[i].id,
          badgeId: badge.id,
        },
      })

      if (!existing) {
        await prisma.studentBadge.create({
          data: {
            studentId: students[i].id,
            badgeId: badge.id,
            awardedAt: new Date(),
          },
        })

        console.log(`   🏆 ${students[i].firstName} ${students[i].lastName} получил значок "${badge.name}"`)
      }
    }
  }

  // 6. Создаем домашние задания
  console.log('\n6️⃣ Создание домашних заданий...')
  
  const assignmentCount = Math.min(classSubjects.length, 2)
  const createdAssignments = []

  for (let i = 0; i < assignmentCount; i++) {
    const dueDate = new Date()
    dueDate.setDate(dueDate.getDate() + 7) // Через неделю

    const assignment = await prisma.assignment.create({
      data: {
        classSubjectId: classSubjects[i].id,
        teacherId: teacher.id,
        title: `Домашнее задание по ${classSubjects[i].subject.name?.ru ?? classSubjects[i].subject.name}`,
        description: `Решить задачи 1-10 на странице ${10 + i * 5}`,
        dueAt: dueDate,
        maxScore: 100,
        isPublished: true,
      },
    })

    createdAssignments.push(assignment)
    console.log(`   📝 Создано: ${assignment.title}`)

    // Создаем сдачу задания от одного ученика
    if (students.length > i) {
      await prisma.submission.create({
        data: {
          assignmentId: assignment.id,
          studentId: students[i].id,
          answerText: 'Задание выполнено',
          submittedAt: new Date(),
          status: 'submitted',
          isLate: false,
        },
      })

      console.log(`   ✅ ${students[i].firstName} ${students[i].lastName} сдал(а) задание`)
    }
  }

  console.log('\n' + '='.repeat(60))
  console.log('✅ ГОТОВО!')
  console.log('='.repeat(60))
  console.log(`\n📊 Создано:`)
  console.log(`   - Уроков: ${lessons.length}`)
  console.log(`   - Оценок: ${gradeCount}`)
  console.log(`   - Записей о посещаемости: ${attendanceCount}`)
  console.log(`   - Записей о поведении: ${Math.min(students.length, 3)}`)
  console.log(`   - Достижений: ${Math.min(students.length, 2)}`)
  console.log(`   - Домашних заданий: ${createdAssignments.length}`)
  console.log(`   - Сдано заданий: ${Math.min(assignmentCount, students.length)}`)
  console.log(`\n💡 Теперь на админ-панели отобразятся реальные данные!`)
  console.log(`   Перейдите на: http://localhost:3000/admin/dashboard\n`)
}

main()
  .catch((e) => {
    console.error('❌ Ошибка:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
