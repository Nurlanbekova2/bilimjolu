/**
 * BilimJolu — 10 Subject Visual Configuration
 * Физика · Химия · Математика · Биология · Информатика
 * История · Алгебра · Английский язык · Кыргыз тили · Геометрия
 */

export interface SubjectConfig {
  code: string
  icon: LucideIcon
  /** Tailwind gradient classes (from-… to-…) */
  gradient: string
  /** Raw CSS gradient string for inline styles */
  gradientRaw: string
  /** Card background gradient (darker, vivid — like reference) */
  cardGradient: string
  colors: {
    primary: string
    secondary: string
    accent: string
    glow: string      // rgba glow colour
    // aliases kept for backward compat with older components
    bg: string
    bgGlow: string
    text: string
  }
  category: 'exact' | 'humanitarian' | 'natural' | 'tech'
  names:   { ru: string; kg: string; en: string }
  tagline: { ru: string; kg: string; en: string }
}

export const SUBJECTS: SubjectConfig[] = [
  {
    code: 'physics',
    icon: Atom,
    gradient:     'from-[#1a1a6e] to-[#8b2fc9]',
    gradientRaw:  'linear-gradient(135deg,#1a1a6e 0%,#8b2fc9 100%)',
    cardGradient: 'linear-gradient(145deg,#1a1a6e 0%,#4a1a8e 50%,#8b2fc9 100%)',
    colors: { primary:'#8b2fc9', secondary:'#4a90e2', accent:'#f5a623', glow:'rgba(139,47,201,0.5)', bg:'#1a1a4e', bgGlow:'rgba(139,47,201,0.15)', text:'#e0d7ff' },
    category: 'exact',
    names:   { ru:'Физика',    kg:'Физика',    en:'Physics'  },
    tagline: { ru:'Открой законы Вселенной',       kg:'Ааламдын мыйзамдарын ач',  en:'Discover the laws of the Universe' },
  },
  {
    code: 'chemistry',
    icon: FlaskConical,
    gradient:     'from-[#0d1b4b] to-[#1a7a4a]',
    gradientRaw:  'linear-gradient(135deg,#0d1b4b 0%,#1a7a4a 100%)',
    cardGradient: 'linear-gradient(145deg,#0d1b4b 0%,#1a4a7a 40%,#1a7a4a 100%)',
    colors: { primary:'#1a7a4a', secondary:'#4a90e2', accent:'#7b2ff7', glow:'rgba(26,122,74,0.5)', bg:'#0a2a1a', bgGlow:'rgba(26,122,74,0.15)', text:'#d1fae5' },
    category: 'natural',
    names:   { ru:'Химия',     kg:'Химия',     en:'Chemistry' },
    tagline: { ru:'Изучай вещества и их превращения', kg:'Заттарды жана алардын өзгөрүүлөрүн үйрөн', en:'Study matter and its transformations' },
  },
  {
    code: 'mathematics',
    icon: Calculator,
    gradient:     'from-[#1a0a5e] to-[#6a3de8]',
    gradientRaw:  'linear-gradient(135deg,#1a0a5e 0%,#6a3de8 100%)',
    cardGradient: 'linear-gradient(145deg,#1a0a5e 0%,#3a1a9e 50%,#6a3de8 100%)',
    colors: { primary:'#6a3de8', secondary:'#f97316', accent:'#fbbf24', glow:'rgba(106,61,232,0.5)', bg:'#1a0a4e', bgGlow:'rgba(106,61,232,0.15)', text:'#ede9fe' },
    category: 'exact',
    names:   { ru:'Математика', kg:'Математика', en:'Mathematics' },
    tagline: { ru:'Решай. Думай. Развивайся.',  kg:'Чеч. Ойло. Өс.', en:'Solve. Think. Grow.' },
  },
  {
    code: 'biology',
    icon: Dna,
    gradient:     'from-[#064e3b] to-[#065f46]',
    gradientRaw:  'linear-gradient(135deg,#064e3b 0%,#065f46 100%)',
    cardGradient: 'linear-gradient(145deg,#022c22 0%,#064e3b 50%,#047857 100%)',
    colors: { primary:'#10b981', secondary:'#06b6d4', accent:'#34d399', glow:'rgba(16,185,129,0.5)', bg:'#022c22', bgGlow:'rgba(16,185,129,0.15)', text:'#d1fae5' },
    category: 'natural',
    names:   { ru:'Биология',   kg:'Биология',   en:'Biology'  },
    tagline: { ru:'Познай жизнь во всех её формах', kg:'Жашоону анын бардык формаларында тааны', en:'Discover life in all its forms' },
  },
  {
    code: 'informatics',
    icon: Monitor,
    gradient:     'from-[#0c1a3a] to-[#1e3a8a]',
    gradientRaw:  'linear-gradient(135deg,#0c1a3a 0%,#1e3a8a 100%)',
    cardGradient: 'linear-gradient(145deg,#0c1a3a 0%,#1e3a8a 50%,#2563eb 100%)',
    colors: { primary:'#3b82f6', secondary:'#06b6d4', accent:'#818cf8', glow:'rgba(59,130,246,0.5)', bg:'#0c1a3a', bgGlow:'rgba(59,130,246,0.15)', text:'#e0e7ff' },
    category: 'tech',
    names:   { ru:'Информатика', kg:'Информатика', en:'Informatics' },
    tagline: { ru:'Создавай цифровой мир',       kg:'Санариптик дүйнө жаратуу', en:'Build the digital world' },
  },
  {
    code: 'history',
    icon: Landmark,
    gradient:     'from-[#3d1a00] to-[#92400e]',
    gradientRaw:  'linear-gradient(135deg,#3d1a00 0%,#92400e 100%)',
    cardGradient: 'linear-gradient(145deg,#3d1a00 0%,#78350f 50%,#d97706 100%)',
    colors: { primary:'#d97706', secondary:'#f59e0b', accent:'#fcd34d', glow:'rgba(217,119,6,0.5)', bg:'#3d1a00', bgGlow:'rgba(217,119,6,0.15)', text:'#fef3c7' },
    category: 'humanitarian',
    names:   { ru:'История',    kg:'Тарых',      en:'History'  },
    tagline: { ru:'Путешествуй во времени',        kg:'Убакытта саякат жасоо', en:'Travel through time' },
  },
  {
    code: 'algebra',
    icon: Sigma,
    gradient:     'from-[#1e0a4a] to-[#4c1d95]',
    gradientRaw:  'linear-gradient(135deg,#1e0a4a 0%,#4c1d95 100%)',
    cardGradient: 'linear-gradient(145deg,#1e0a4a 0%,#4c1d95 55%,#7c3aed 100%)',
    colors: { primary:'#7c3aed', secondary:'#a78bfa', accent:'#f97316', glow:'rgba(124,58,237,0.5)', bg:'#1e0a4a', bgGlow:'rgba(124,58,237,0.15)', text:'#ede9fe' },
    category: 'exact',
    names:   { ru:'Алгебра',    kg:'Алгебра',    en:'Algebra'  },
    tagline: { ru:'Уравнения, функции, числа',    kg:'Теңдемелер, функциялар, сандар', en:'Equations, functions, numbers' },
  },
  {
    code: 'english',
    icon: Languages,
    gradient:     'from-[#0c2a4a] to-[#1e4a8a]',
    gradientRaw:  'linear-gradient(135deg,#0c2a4a 0%,#1e4a8a 100%)',
    cardGradient: 'linear-gradient(145deg,#0c2a4a 0%,#1d4ed8 50%,#3b82f6 100%)',
    colors: { primary:'#60a5fa', secondary:'#f43f5e', accent:'#fbbf24', glow:'rgba(96,165,250,0.5)', bg:'#0c2a4a', bgGlow:'rgba(96,165,250,0.15)', text:'#dbeafe' },
    category: 'humanitarian',
    names:   { ru:'Английский язык', kg:'Англис тили', en:'English' },
    tagline: { ru:'Говори. Понимай. Путешествуй.', kg:'Сүйлөй. Түшүн. Саякат жаса.', en:'Speak. Understand. Travel.' },
  },
  {
    code: 'kyrgyz',
    icon: BookOpen,
    gradient:     'from-[#4a0a0a] to-[#b91c1c]',
    gradientRaw:  'linear-gradient(135deg,#4a0a0a 0%,#b91c1c 100%)',
    cardGradient: 'linear-gradient(145deg,#4a0a0a 0%,#991b1b 50%,#dc2626 100%)',
    colors: { primary:'#ef4444', secondary:'#f97316', accent:'#fcd34d', glow:'rgba(239,68,68,0.5)', bg:'#4a0a0a', bgGlow:'rgba(239,68,68,0.15)', text:'#fee2e2' },
    category: 'humanitarian',
    names:   { ru:'Кыргыз тили', kg:'Кыргыз тили', en:'Kyrgyz Language' },
    tagline: { ru:'Язык, культура, наследие',      kg:'Тил, маданият, мурас', en:'Language, culture, heritage' },
  },
  {
    code: 'geometry',
    icon: Triangle,
    gradient:     'from-[#0a1a3a] to-[#0e4d6e]',
    gradientRaw:  'linear-gradient(135deg,#0a1a3a 0%,#0e4d6e 100%)',
    cardGradient: 'linear-gradient(145deg,#0a1a3a 0%,#0369a1 55%,#0ea5e9 100%)',
    colors: { primary:'#0ea5e9', secondary:'#38bdf8', accent:'#f0abfc', glow:'rgba(14,165,233,0.5)', bg:'#0a1a3a', bgGlow:'rgba(14,165,233,0.15)', text:'#e0f2fe' },
    category: 'exact',
    names:   { ru:'Геометрия',  kg:'Геометрия',  en:'Geometry' },
    tagline: { ru:'Фигуры, теоремы, пространство', kg:'Фигуралар, теоремалар, мейкиндик', en:'Shapes, theorems, space' },
  },
]

export const SUBJECT_BY_CODE: Record<string, SubjectConfig> =
  Object.fromEntries(SUBJECTS.map(s => [s.code, s]))

export const SUBJECT_ORDER = SUBJECTS.map(s => s.code)

export function getSubjectConfig(code: string): SubjectConfig {
  return SUBJECT_BY_CODE[code] ?? SUBJECTS[0]
}

export function guessSubjectCode(name: string): string {
  const n = name.toLowerCase()
  if (n.includes('физик') && !n.includes('физкульт')) return 'physics'
  if (n.includes('хими'))  return 'chemistry'
  if (n.includes('алгебр')) return 'algebra'
  if (n.includes('геометр')) return 'geometry'
  if (n.includes('матем'))  return 'mathematics'
  if (n.includes('биолог')) return 'biology'
  if (n.includes('информ')) return 'informatics'
  if (n.includes('истори') || n.includes('тарых')) return 'history'
  if (n.includes('кыргыз')) return 'kyrgyz'
  if (n.includes('англи') || n.includes('english')) return 'english'
  return 'mathematics'
}
import { Atom, BookOpen, Calculator, Dna, FlaskConical, Landmark, Languages, Monitor, Sigma, Triangle, type LucideIcon } from 'lucide-react'
