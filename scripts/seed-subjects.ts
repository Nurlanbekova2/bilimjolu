/**
 * Seed standard school subjects.
 * Run with:  npx tsx scripts/seed-subjects.ts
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

const SUBJECTS = [
  { code: 'RU',    nameRu: 'Русский язык',                                      nameKy: 'Орус тили' },
  { code: 'KY',    nameRu: 'Кыргызский язык',                                   nameKy: 'Кыргыз тили' },
  { code: 'EN',    nameRu: 'Английский язык (Oxford)',                           nameKy: 'Англис тили (Oxford)' },
  { code: 'AR',    nameRu: 'Арабский язык (углублённо)',                         nameKy: 'Араб тили (тереңдетилген)' },
  { code: 'MATH',  nameRu: 'Математика',                                        nameKy: 'Математика' },
  { code: 'PHYS',  nameRu: 'Физика',                                            nameKy: 'Физика' },
  { code: 'CHEM',  nameRu: 'Химия',                                             nameKy: 'Химия' },
  { code: 'BIO',   nameRu: 'Биология',                                          nameKy: 'Биология' },
  { code: 'HIST',  nameRu: 'История',                                            nameKy: 'Тарых' },
  { code: 'GEO',   nameRu: 'География',                                          nameKy: 'География' },
  { code: 'CS',    nameRu: 'Информатика',                                        nameKy: 'Информатика' },
  { code: 'ORT',   nameRu: 'Подготовка к ОРТ',                                  nameKy: 'ОРТга даярдык' },
  { code: 'QURAN', nameRu: 'Куран окуу',                                        nameKy: 'Куран окуу' },
  { code: 'CHESS', nameRu: 'Шахматы',                                           nameKy: 'Шахмат' },
  { code: 'SPEED', nameRu: 'Скорочтение',                                       nameKy: 'Тез окуу' },
  { code: 'MENT',  nameRu: 'Ментальная арифметика',                             nameKy: 'Менталдык арифметика' },
  { code: 'GYM',   nameRu: 'Гимнастика',                                        nameKy: 'Гимнастика' },
  { code: 'ART',   nameRu: 'Изобразительное искусство (живопись, каллиграфия)',  nameKy: 'Сүрөт өнөрү (сүрөт, каллиграфия)' },
  { code: 'SPORT', nameRu: 'Различные виды спорта',                             nameKy: 'Ар кандай спорт түрлөрү' },
  { code: 'CRIT',  nameRu: 'Развитие кри��ического мышления',                    nameKy: 'Критикалык ой жүгүртүүнү өнүктүрүү' },
]

async function main() {
  let created = 0
  let skipped = 0

  for (const s of SUBJECTS) {
    const existing = await prisma.subject.findUnique({ where: { code: s.code } })
    if (existing) {
      console.log(`  skip   ${s.code.padEnd(7)} — уже существует`)
      skipped++
      continue
    }
    await prisma.subject.create({
      data: {
        code: s.code,
        name: { ru: s.nameRu, ky: s.nameKy },
        isActive: true,
      },
    })
    console.log(`  ✓ создан  ${s.code.padEnd(7)} — ${s.nameRu}`)
    created++
  }

  console.log(`\nГотово: создано ${created}, пропущено ${skipped}`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
