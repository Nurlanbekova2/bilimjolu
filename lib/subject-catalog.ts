/**
 * Display catalog for the school's subjects as stored in the database.
 *
 * The database uses codes like MATH / AR / CHESS and has only ru/ky names,
 * so this maps every subject to a trilingual name, tagline, colours and icon.
 * Subjects with a hand-drawn illustration reuse SUBJECTS from subject-config;
 * the rest get their own palette and a generic animated illustration.
 */
import {
  Activity, BookOpen, Brain, Castle, Dumbbell, Gauge, Globe2, GraduationCap,
  Languages, Lightbulb, Palette, ScrollText, type LucideIcon,
} from 'lucide-react'
import { SUBJECT_BY_CODE } from '@/lib/subject-config'

type Text3 = { ru: string; kg: string; en: string }

export type DisplaySubject = {
  /** Stable key used to merge duplicate database rows. */
  key: string
  /** Code of the hand-drawn illustration, or null for the generic one. */
  illustration: string | null
  icon: LucideIcon
  cardGradient: string
  glow: string
  accent: string
  names: Text3
  tagline: Text3
}

/** Database code → illustrated subject from subject-config. */
const DB_TO_CONFIG: Record<string, string> = {
  PHYS: 'physics', CHEM: 'chemistry', MATH: 'mathematics', BIO: 'biology', CS: 'informatics',
  HIST: 'history', EN: 'english', KY: 'kyrgyz', ALG: 'algebra', GEOM: 'geometry',
}

const NAME_OVERRIDES: Record<string, Partial<Record<'names' | 'tagline', Text3>>> = {
  EN: { names: { ru: 'Английский язык (Oxford)', kg: 'Англис тили (Oxford)', en: 'English (Oxford)' } },
  HIST: { names: { ru: 'История', kg: 'Тарых', en: 'History' } },
}

type Extra = Omit<DisplaySubject, 'key' | 'illustration'>
const palette = (from: string, mid: string, to: string, glow: string, accent: string) => ({
  cardGradient: `linear-gradient(145deg,${from} 0%,${mid} 50%,${to} 100%)`, glow, accent,
})

const EXTRAS: Record<string, Extra> = {
  AR: { icon: Languages, ...palette('#123524', '#1e5b3c', '#2f8f5b', 'rgba(47,143,91,0.5)', '#facc15'),
    names: { ru: 'Арабский язык (углублённо)', kg: 'Араб тили (тереңдетилген)', en: 'Arabic (advanced)' },
    tagline: { ru: 'Язык, письмо и культура', kg: 'Тил, жазуу жана маданият', en: 'Language, script and culture' } },
  ART: { icon: Palette, ...palette('#5b1a3a', '#a33a5e', '#e07a5f', 'rgba(224,122,95,0.5)', '#fde68a'),
    names: { ru: 'Изобразительное искусство', kg: 'Сүрөт өнөрү', en: 'Fine arts' },
    tagline: { ru: 'Живопись и каллиграфия', kg: 'Сүрөт жана каллиграфия', en: 'Painting and calligraphy' } },
  CHESS: { icon: Castle, ...palette('#111827', '#374151', '#6b7280', 'rgba(107,114,128,0.5)', '#f5f5f4'),
    names: { ru: 'Шахматы', kg: 'Шахмат', en: 'Chess' },
    tagline: { ru: 'Стратегия и логика', kg: 'Стратегия жана логика', en: 'Strategy and logic' } },
  CRIT: { icon: Lightbulb, ...palette('#3b1d60', '#6d28d9', '#a855f7', 'rgba(168,85,247,0.5)', '#fde047'),
    names: { ru: 'Критическое мышление', kg: 'Критикалык ой жүгүртүү', en: 'Critical thinking' },
    tagline: { ru: 'Анализируй и аргументируй', kg: 'Талда жана далилде', en: 'Analyse and argue' } },
  GEO: { icon: Globe2, ...palette('#0c3a5b', '#14708f', '#22a3a3', 'rgba(34,163,163,0.5)', '#bef264'),
    names: { ru: 'География', kg: 'География', en: 'Geography' },
    tagline: { ru: 'Страны, природа и карты', kg: 'Өлкөлөр, жаратылыш жана карталар', en: 'Countries, nature and maps' } },
  GYM: { icon: Activity, ...palette('#5c1d1d', '#a83232', '#ef6b4a', 'rgba(239,107,74,0.5)', '#fed7aa'),
    names: { ru: 'Гимнастика', kg: 'Гимнастика', en: 'Gymnastics' },
    tagline: { ru: 'Гибкость, сила и координация', kg: 'Ийкемдүүлүк, күч жана координация', en: 'Flexibility, strength, balance' } },
  MENT: { icon: Brain, ...palette('#1e1b4b', '#3730a3', '#0ea5e9', 'rgba(14,165,233,0.5)', '#fbbf24'),
    names: { ru: 'Ментальная арифметика', kg: 'Менталдык арифметика', en: 'Mental arithmetic' },
    tagline: { ru: 'Быстрый счёт в уме', kg: 'Оозеки тез эсептөө', en: 'Fast calculation in your head' } },
  ORT: { icon: GraduationCap, ...palette('#1a2744', '#243358', '#8b6f47', 'rgba(139,111,71,0.5)', '#fde68a'),
    names: { ru: 'Подготовка к ОРТ', kg: 'ЖРТга даярдык', en: 'National test (ORT) prep' },
    tagline: { ru: 'Уверенно к поступлению', kg: 'Окууга ишенимдүү кадам', en: 'Get ready for university' } },
  QURAN: { icon: ScrollText, ...palette('#0f3b2e', '#14614a', '#c2a15b', 'rgba(194,161,91,0.5)', '#fef3c7'),
    names: { ru: 'Чтение Корана', kg: 'Куран окуу', en: 'Quran reading' },
    tagline: { ru: 'Чтение и понимание', kg: 'Окуу жана түшүнүү', en: 'Reading and understanding' } },
  RU: { icon: BookOpen, ...palette('#1e3a8a', '#2563eb', '#dc2626', 'rgba(37,99,235,0.5)', '#fef9c3'),
    names: { ru: 'Русский язык', kg: 'Орус тили', en: 'Russian language' },
    tagline: { ru: 'Грамотность и речь', kg: 'Сабаттуулук жана сүйлөө', en: 'Literacy and speech' } },
  SPEED: { icon: Gauge, ...palette('#422006', '#b45309', '#f59e0b', 'rgba(245,158,11,0.5)', '#fef3c7'),
    names: { ru: 'Скорочтение', kg: 'Тез окуу', en: 'Speed reading' },
    tagline: { ru: 'Читай быстрее, понимай больше', kg: 'Тезирээк оку, көбүрөөк түшүн', en: 'Read faster, understand more' } },
  SPORT: { icon: Dumbbell, ...palette('#064e3b', '#047857', '#10b981', 'rgba(16,185,129,0.5)', '#d9f99d'),
    names: { ru: 'Спорт', kg: 'Спорт', en: 'Sports' },
    tagline: { ru: 'Разные виды спорта', kg: 'Ар кандай спорт түрлөрү', en: 'A variety of sports' } },
}

/** Recognise a subject by its (any-language) name when the code is unknown. */
function guessKey(name: string): string | null {
  const n = name.toLowerCase()
  const rules: [string[], string][] = [
    [['физик', 'physic'], 'PHYS'], [['хими', 'chemi'], 'CHEM'], [['алгебр', 'algebra'], 'ALG'],
    [['геометр', 'geometr'], 'GEOM'], [['ментал', 'mental'], 'MENT'], [['матем', 'math'], 'MATH'],
    [['биолог', 'biolog'], 'BIO'], [['информ', 'comput'], 'CS'], [['истори', 'тарых', 'histor'], 'HIST'],
    [['кыргыз'], 'KY'], [['англи', 'english'], 'EN'], [['араб', 'arab'], 'AR'], [['орус', 'русск', 'russian'], 'RU'],
    [['географ', 'geograph'], 'GEO'], [['шахмат', 'chess'], 'CHESS'], [['гимнаст', 'gymnast'], 'GYM'],
    [['спорт', 'sport'], 'SPORT'], [['скороч', 'тез окуу', 'speed'], 'SPEED'], [['куран', 'коран', 'quran'], 'QURAN'],
    [['орт', 'жрт'], 'ORT'], [['критич', 'критикал', 'critical'], 'CRIT'], [['искусств', 'сүрөт', 'art'], 'ART'],
  ]
  for (const [needles, key] of rules) if (needles.some(x => n.includes(x))) return key
  return null
}

function pick(value: unknown, lang: 'ru' | 'kg' | 'en'): string {
  if (typeof value === 'string') return value.trim()
  if (value && typeof value === 'object') {
    const v = value as Record<string, unknown>
    const s = (lang === 'kg' ? v.kg ?? v.ky : v[lang]) ?? v.ru ?? v.kg ?? v.ky ?? v.en
    return typeof s === 'string' ? s.trim() : ''
  }
  return ''
}

const FALLBACK_PALETTES = [
  palette('#1a2744', '#2e4175', '#5b7bc4', 'rgba(91,123,196,0.5)', '#fde68a'),
  palette('#3f2a14', '#8b6f47', '#c4a882', 'rgba(196,168,130,0.5)', '#fff7ed'),
  palette('#134e4a', '#0f766e', '#14b8a6', 'rgba(20,184,166,0.5)', '#fef9c3'),
]

export function resolveSubject(row: { code?: string | null; name: unknown; description?: unknown }): DisplaySubject {
  const rawCode = (row.code ?? '').trim().toUpperCase()
  const ruName = pick(row.name, 'ru')
  const key = DB_TO_CONFIG[rawCode] || EXTRAS[rawCode] ? rawCode : guessKey(`${ruName} ${pick(row.name, 'kg')} ${pick(row.name, 'en')}`)

  if (key && DB_TO_CONFIG[key]) {
    const config = SUBJECT_BY_CODE[DB_TO_CONFIG[key]]
    return {
      key, illustration: config.code, icon: config.icon, cardGradient: config.cardGradient,
      glow: config.colors.glow, accent: config.colors.accent,
      names: NAME_OVERRIDES[key]?.names ?? config.names,
      tagline: NAME_OVERRIDES[key]?.tagline ?? config.tagline,
    }
  }
  if (key && EXTRAS[key]) return { key, illustration: null, ...EXTRAS[key] }

  // Unknown subject: show the database name as-is in every language.
  const names = { ru: ruName, kg: pick(row.name, 'kg') || ruName, en: pick(row.name, 'en') || ruName }
  const description = { ru: pick(row.description, 'ru'), kg: pick(row.description, 'kg'), en: pick(row.description, 'en') }
  const hash = [...ruName].reduce((a, c) => a + c.charCodeAt(0), 0)
  return {
    key: `name:${ruName.toLowerCase()}`, illustration: null, icon: BookOpen,
    ...FALLBACK_PALETTES[hash % FALLBACK_PALETTES.length],
    names,
    tagline: { ru: description.ru, kg: description.kg || description.ru, en: description.en || description.ru },
  }
}

/** Resolve database rows and merge duplicates (the same subject entered twice). */
export function resolveSubjects<T extends { code?: string | null; name: unknown; description?: unknown }>(rows: T[]) {
  const seen = new Map<string, DisplaySubject & { source: T }>()
  for (const row of rows) {
    const subject = resolveSubject(row)
    if (!subject.names.ru) continue
    if (!seen.has(subject.key)) seen.set(subject.key, { ...subject, source: row })
  }
  const order = ['MATH', 'ALG', 'GEOM', 'PHYS', 'CHEM', 'BIO', 'CS', 'KY', 'RU', 'EN', 'AR', 'HIST', 'GEO', 'CRIT', 'MENT', 'SPEED', 'ORT', 'ART', 'QURAN', 'CHESS', 'GYM', 'SPORT']
  return [...seen.values()].sort((a, b) => {
    const ai = order.indexOf(a.key), bi = order.indexOf(b.key)
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi) || a.names.ru.localeCompare(b.names.ru)
  })
}
