import { randomBytes } from 'node:crypto'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'

/** Make the student active and give them a code if they have none. Returns the code, or null if no free code was found. */
export async function activateStudent(id: string, edits: Prisma.StudentUpdateManyMutationInput = {}): Promise<string | null> {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const studentCode = `BJ-${randomBytes(4).toString('hex').toUpperCase()}`
    try {
      const result = await prisma.student.updateMany({ where: { id, studentCode: null }, data: { ...edits, status: 'active', studentCode } })
      if (result.count === 1) return studentCode
      const updated = await prisma.student.update({ where: { id }, data: { ...edits, status: 'active' }, select: { studentCode: true } })
      if (updated.studentCode) return updated.studentCode
    } catch (error) {
      if ((error as { code?: string }).code !== 'P2002') throw error
    }
  }
  return null
}
