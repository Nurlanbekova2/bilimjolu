import { randomUUID } from 'node:crypto'
import { prisma } from '@/lib/prisma'

/**
 * Messages from the school administration. A student's messages are kept with the profile
 * (notes.messages), so they wait even for a student who has not signed in yet; a teacher's
 * are Notification rows of the account. What was sent is recorded in the audit log.
 */
export const MESSAGE_EVENT = 'admin_message'
const SENT_ACTION = 'message_sent'
const KEEP = 20

export async function messageStudents(ids: string[], title: string, content: string) {
  const sentAt = new Date().toISOString()
  let sent = 0
  for (const id of ids) {
    // One short transaction per student: the row is locked, so nothing else written to notes is lost.
    await prisma.$transaction(async tx => {
      const rows = await tx.$queryRaw<{ notes: string | null }[]>`SELECT notes FROM students WHERE id = ${id} FOR UPDATE`
      if (!rows[0]) return
      let notes: Record<string, unknown> = {}
      try { notes = JSON.parse(rows[0].notes ?? '{}') ?? {} } catch { /* not JSON: start again */ }
      const messages = Array.isArray(notes.messages) ? notes.messages : []
      notes.messages = [...messages, { id: randomUUID(), title, content, sentAt, read: false, from: 'admin' }].slice(-KEEP)
      await tx.student.update({ where: { id }, data: { notes: JSON.stringify(notes) }, select: { id: true } })
      sent++
    })
  }
  return sent
}

/** Teachers who have never signed in have no account yet, so nothing can reach them: they are not counted. */
export async function messageTeachers(where: { id?: string }, title: string, content: string) {
  const teachers = await prisma.employee.findMany({ where: { ...where, isTeacher: true, status: 'active' }, select: { userId: true } })
  const userIds = teachers.flatMap(t => t.userId ?? [])
  if (userIds.length) await prisma.notification.createMany({ data: userIds.map(recipientUserId => ({ recipientUserId, eventType: MESSAGE_EVENT, title, message: content })) })
  return { sent: userIds.length, missed: teachers.length - userIds.length }
}

export async function recordSent(entry: { title: string; content: string; to: string; count: number }) {
  await prisma.auditLog.create({ data: { action: SENT_ACTION, entityType: 'message', newValues: entry }, select: { id: true } })
}

export async function listSent() {
  const rows = await prisma.auditLog.findMany({ where: { action: SENT_ACTION }, orderBy: { createdAt: 'desc' }, take: 50, select: { id: true, createdAt: true, newValues: true } })
  return rows.map(r => {
    const v = (r.newValues ?? {}) as Record<string, unknown>
    return { id: r.id, sentAt: r.createdAt.toISOString(), title: String(v.title ?? ''), content: String(v.content ?? ''), to: String(v.to ?? ''), count: Number(v.count ?? 0) }
  })
}
