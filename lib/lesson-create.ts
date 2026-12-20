import { prisma } from '@/lib/prisma'
import { timeToDate, todayDate } from '@/lib/content'

/** Create a lesson; its time and room come from the class timetable. No topic = only attendance was marked in the journal. */
export async function createTeacherLesson(input: { teacherId: string; classSubjectId: string; lessonDate: Date; topic: string | null; homework?: string | null }) {
  const { classSubjectId, lessonDate } = input
  const [slots, taken] = await Promise.all([
    prisma.scheduleTemplate.findMany({
      where: { classSubjectId, dayOfWeek: ((lessonDate.getUTCDay() + 6) % 7) + 1, OR: [{ effectiveTo: null }, { effectiveTo: { gte: todayDate() } }] },
      orderBy: { bellSchedule: { startTime: 'asc' } }, include: { bellSchedule: true },
    }),
    prisma.lesson.findMany({ where: { classSubjectId, lessonDate }, select: { scheduleTemplateId: true } }),
  ])
  const slot = slots.find(s => !taken.some(l => l.scheduleTemplateId === s.id))
  return prisma.lesson.create({
    data: {
      classSubjectId, lessonDate, topic: input.topic, homeworkSummary: input.homework || null, actualTeacherId: input.teacherId, status: 'completed',
      scheduleTemplateId: slot?.id ?? null, actualRoomId: slot?.roomId ?? null,
      startTime: slot?.bellSchedule.startTime ?? timeToDate('08:00')!, endTime: slot?.bellSchedule.endTime ?? timeToDate('08:45')!,
    },
    select: { id: true },
  })
}
