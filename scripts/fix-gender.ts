/**
 * One-time migration: normalise gender values in the students table.
 * 'Мужской' → 'male'   |   'Женский' → 'female'
 * Run with:  npx tsx scripts/fix-gender.ts
 */
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import * as dotenv from 'dotenv'

dotenv.config()

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL is not set')

const adapter = new PrismaPg({ connectionString })
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any)

async function main() {
  const maleFix = await prisma.student.updateMany({
    where: { gender: 'Мужской' },
    data:  { gender: 'male' },
  })

  const femaleFix = await prisma.student.updateMany({
    where: { gender: 'Женский' },
    data:  { gender: 'female' },
  })

  // Also fix any accidental ALL-CAPS variants
  const maleCapFix = await prisma.student.updateMany({
    where: { gender: 'MALE' },
    data:  { gender: 'male' },
  })

  const femaleCapFix = await prisma.student.updateMany({
    where: { gender: 'FEMALE' },
    data:  { gender: 'female' },
  })

  console.log(`Мужской  → male   : ${maleFix.count} записей`)
  console.log(`Женский  → female : ${femaleFix.count} записей`)
  console.log(`MALE     → male   : ${maleCapFix.count} записей`)
  console.log(`FEMALE   → female : ${femaleCapFix.count} записей`)
  console.log('\nМиграция завершена ✓')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
