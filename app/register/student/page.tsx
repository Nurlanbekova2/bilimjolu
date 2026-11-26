'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  GraduationCap, User, Users, BookOpen, Mail, CheckCircle2,
  ArrowLeft, Loader2, Hash, Calendar, Search,
} from 'lucide-react'

const P = {
  navy: '#1A2744', navyMid: '#243358', brown: '#8B6F47',
  brownLt: '#C4A882', beige: '#FAF8F5', beigeM: '#F0EBE1',
  beigeD: '#E2D9CB', cream: '#FFF9F0', gray: '#6B6860',
  grayLt: '#A09D97', white: '#FFFFFF',
}

interface Student {
  id: string
  name: string
  studentCode: string
  grade: string
  gender: string
  createdAt: string
}

const GRADE_HINTS = [
  '1А','1Б','1В','2А','2Б','2В','3А','3Б','3В','4А','4Б','4В',
  '5А','5Б','5В','6А','6Б','6В','7А','7Б','7В','8А','8Б','8В',
  '9А','9Б','9В','10А','10Б','10В','11А','11Б','11В',
]

function InputField({ label, required, hint, children }: {
  label: string; required?: boolean; hint?: string; children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm font-bold mb-1.5" style={{ color: P.navy }}>
        {label} {required && <span style={{ color: '#C0392B' }}>*</span>}
      </label>
      {children}
      {hint && <p className="text-xs mt-1" style={{ color: P.grayLt }}>{hint}</p>}
    </div>
  )
}

const inputCls = 'w-full px-4 py-2.5 rounded-xl border text-sm font-medium outline-none transition-all'
const inputStyle = { borderColor: P.beigeD, background: P.beige, color: P.navy }

const GENDER_GRADS: Record<string, string> = {
  'Мужской': `${P.navy},${P.navyMid}`,
  'Женский': `${P.brown},${P.brownLt}`,
  '': '#7A5A2E,#9A7A4E',
}

export default function StudentRegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    lastName: '', firstName: '', middleName: '',
    grade: '', gender: '', birthYear: '',
    studentEmail: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<{ code: string } | null>(null)
  const [error, setError] = useState('')
  const [students, setStudents] = useState<Student[]>([])
  const [listLoading, setListLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [focused, setFocused] = useState('')

  useEffect(() => { fetchStudents() }, [])

  async function fetchStudents() {
    setListLoading(true)
    try {
      const res = await fetch('/api/register/student')
      if (!res.ok) throw new Error()
      const data = await res.json()
      if (data.success) setStudents(data.students)
    } catch { /* silent */ }
    setListLoading(false)
  }

  function set(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function normalizeGrade(raw: string) {
    return raw.trim().replace(/[а-яёa-z]/gi, c => c.toUpperCase())
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess(null)
    if (!form.firstName.trim()) return setError('Укажите имя')
    if (!form.lastName.trim()) return setError('Укажите фамилию')
    const grade = normalizeGrade(form.grade)
    if (!grade) return setError('Укажите класс (например: 7А или 10Б)')
    setLoading(true)
    try {
      const res = await fetch('/api/register/student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, grade }),
      })
      let data: { success: boolean; studentCode?: string; message?: string }
      try { data = await res.json() } catch { throw new Error('Ошибка чтения ответа сервера') }
      if (data.success) {
        setSuccess({ code: data.studentCode ?? '' })
        setForm({
          lastName: '', firstName: '', middleName: '', grade: '', gender: '',
          birthYear: '', studentEmail: '',
        })
        fetchStudents()
      } else {
        setError(data.message ?? 'Ошибка при регистрации')
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ошибка соединения с сервером')
    }
    setLoading(false)
  }

  const lowerSearch = search.toLowerCase()
  const filtered = students.filter(s =>
    !search ||
    s.name.toLowerCase().includes(lowerSearch) ||
    s.grade.toLowerCase().includes(lowerSearch) ||
    s.studentCode.toLowerCase().includes(lowerSearch)
  )

  const byGrade: Record<string, Student[]> = {}
  filtered.forEach(s => {
    const g = s.grade || 'Без класса'
    if (!byGrade[g]) byGrade[g] = []
    byGrade[g].push(s)
  })

  const existingGrades = Array.from(new Set(students.map(s => s.grade).filter(Boolean))).sort()

  function borderStyle(field: string) {
    return focused === field
      ? { ...inputStyle, borderColor: P.navy, boxShadow: `0 0 0 3px ${P.navy}18` }
      : inputStyle
  }

  return (
    <div className="page-enter min-h-screen" style={{ background: P.beige }}>
      <datalist id="grade-hints">
        {GRADE_HINTS.map(g => <option key={g} value={g} />)}
      </datalist>

      <header className="border-b" style={{ background: P.white, borderColor: P.beigeD }}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow"
              style={{ background: `linear-gradient(135deg,${P.navy},${P.navyMid})` }}>
              <GraduationCap className="text-white" strokeWidth={2} style={{ width: 18, height: 18 }} />
            </div>
            <span className="font-black text-base" style={{ color: P.navy }}>Bilimjolu</span>
          </Link>
          <div className="flex items-center gap-3">
            <nav className="flex items-center gap-1 rounded-xl border p-1" style={{ borderColor: P.beigeD, background: P.white }}>
              <Link href="/register/student" className="rounded-lg px-3 py-2 text-sm font-black" style={{ background: P.navy, color: P.white }}>Ученик</Link>
              <Link href="/register/teacher" className="rounded-lg px-3 py-2 text-sm font-bold" style={{ color: P.navy }}>Учитель</Link>
            </nav>
            <Link href="/" className="flex items-center gap-1.5 text-sm font-medium" style={{ color: P.gray }}>
              <ArrowLeft className="w-4 h-4" />
              На главную
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-5 gap-8">

          {/* Form */}
          <div className="lg:col-span-2">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border mb-4"
                style={{ background: P.cream, borderColor: P.beigeD, color: P.brown }}>
                <BookOpen className="w-3.5 h-3.5" />
                Регистрация ученика
              </div>
              <h1 className="text-3xl font-black mb-2" style={{ color: P.navy }}>
                Зарегистрироваться как ученик
              </h1>
              <p className="text-sm leading-relaxed" style={{ color: P.gray }}>
                После регистрации ваше имя появится в списке учеников на главной странице.
              </p>
            </div>

            {success && (
              <div className="p-5 rounded-2xl border mb-6" style={{ background: '#F0FDF4', borderColor: '#86EFAC' }}>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" strokeWidth={2} />
                  <span className="font-black text-green-800">Регистрация прошла успешно!</span>
                </div>
                <div className="text-sm text-green-700">Ваш ID ученика:</div>
                <div className="text-2xl font-black mt-1" style={{ color: '#166534' }}>{success.code}</div>
                <div className="text-xs mt-2 text-green-600">
                  Сохраните этот код — он понадобится родителю при регистрации.
                </div>
                <button
                  type="button"
                  onClick={() => router.push(`/auth/login?callbackUrl=${encodeURIComponent('/ru/dashboard/student')}`)}
                  className="inline-flex mt-4 px-4 py-2 rounded-xl text-sm font-bold text-white"
                  style={{ background: P.navy }}
                >
                  Войти в личный кабинет
                </button>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-2xl border mb-6 text-sm font-medium"
                style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#991B1B' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <InputField label="Фамилия" required>
                  <input value={form.lastName} onChange={e => set('lastName', e.target.value)}
                    onFocus={() => setFocused('lastName')} onBlur={() => setFocused('')}
                    placeholder="Акматов" className={inputCls} style={borderStyle('lastName')} />
                </InputField>
                <InputField label="Имя" required>
                  <input value={form.firstName} onChange={e => set('firstName', e.target.value)}
                    onFocus={() => setFocused('firstName')} onBlur={() => setFocused('')}
                    placeholder="Айдар" className={inputCls} style={borderStyle('firstName')} />
                </InputField>
              </div>

              <InputField label="Отчество">
                <input value={form.middleName} onChange={e => set('middleName', e.target.value)}
                  onFocus={() => setFocused('middleName')} onBlur={() => setFocused('')}
                  placeholder="Нурбекович (необязательно)" className={inputCls} style={borderStyle('middleName')} />
              </InputField>

              <InputField label="Email ученика для входа через Google" required>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: P.brownLt }} />
                  <input type="email" required value={form.studentEmail}
                    onChange={e => set('studentEmail', e.target.value)}
                    onFocus={() => setFocused('studentEmail')} onBlur={() => setFocused('')}
                    placeholder="student@gmail.com" autoComplete="email"
                    className={inputCls + ' pl-10'} style={borderStyle('studentEmail')} />
                </div>
              </InputField>

              <InputField label="Класс" required hint="Например: 7А, 10Б или 11В">
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg flex items-center justify-center text-white text-[10px] font-black pointer-events-none"
                    style={{ background: form.grade ? `linear-gradient(135deg,${P.navy},${P.navyMid})` : P.beigeD }}>
                    {form.grade ? normalizeGrade(form.grade)[0] ?? '#' : '#'}
                  </div>
                  <input list="grade-hints" value={form.grade}
                    onChange={e => set('grade', e.target.value)}
                    onFocus={() => setFocused('grade')}
                    onBlur={() => { setFocused(''); set('grade', normalizeGrade(form.grade)) }}
                    placeholder="Введите класс: 7А, 10Б..." autoComplete="off"
                    className={inputCls + ' pl-11'}
                    style={focused === 'grade' ? { ...inputStyle, borderColor: P.navy, boxShadow: `0 0 0 3px ${P.navy}18` } : inputStyle} />
                </div>
              </InputField>

              <div className="grid grid-cols-2 gap-3">
                <InputField label="Пол">
                  <select value={form.gender} onChange={e => set('gender', e.target.value)}
                    className={inputCls} style={inputStyle}>
                    <option value="">— Не указан —</option>
                    <option value="Мужской">Мужской</option>
                    <option value="Женский">Женский</option>
                  </select>
                </InputField>
                <InputField label="Год рождения">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: P.brownLt }} />
                    <input type="number" min="2003" max="2022" value={form.birthYear}
                      onChange={e => set('birthYear', e.target.value)}
                      onFocus={() => setFocused('birthYear')} onBlur={() => setFocused('')}
                      placeholder="2012" className={inputCls + ' pl-10'} style={borderStyle('birthYear')} />
                  </div>
                </InputField>
              </div>

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-base shadow-lg transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: `linear-gradient(135deg,${P.navy},${P.navyMid})`, color: P.white }}>
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <User className="w-5 h-5" />}
                {loading ? 'Сохраняем...' : 'Зарегистрироваться'}
              </button>

              <p className="text-xs text-center" style={{ color: P.grayLt }}>
                Регистрируясь, вы соглашаетесь с политикой конфиденциальности школы
              </p>
            </form>
          </div>

          {/* Students list */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border overflow-hidden" style={{ background: P.white, borderColor: P.beigeD }}>
              <div className="px-5 py-4 border-b" style={{ borderColor: P.beigeD, background: P.beigeM }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" style={{ color: P.brown }} />
                    <span className="font-black text-sm" style={{ color: P.navy }}>Список учеников</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ background: P.navy, color: P.white }}>{students.length}</span>
                  </div>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: P.brownLt }} />
                  <input value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Поиск по имени или классу..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border text-sm outline-none"
                    style={{ borderColor: P.beigeD, background: P.white, color: P.navy }} />
                </div>
              </div>

              <div className="max-h-[560px] overflow-y-auto">
                {listLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <Loader2 className="w-6 h-6 animate-spin" style={{ color: P.brownLt }} />
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="py-16 text-center">
                    <BookOpen className="w-10 h-10 mx-auto mb-3" style={{ color: P.beigeD }} />
                    <div className="text-sm font-medium" style={{ color: P.grayLt }}>
                      {search ? `Ничего не найдено по запросу «${search}»` : 'Пока нет зарегистрированных учеников'}
                    </div>
                    {search && (
                      <button onClick={() => setSearch('')} className="mt-3 text-xs font-bold" style={{ color: P.brown }}>
                        Сбросить поиск
                      </button>
                    )}
                  </div>
                ) : (
                  Object.entries(byGrade)
                    .sort(([a], [b]) => {
                      const numA = parseInt(a) || 0
                      const numB = parseInt(b) || 0
                      return numA !== numB ? numA - numB : a.localeCompare(b)
                    })
                    .map(([grade, list]) => (
                      <div key={grade}>
                        <div className="sticky top-0 px-5 py-2 flex items-center justify-between border-b"
                          style={{ background: P.beigeM, borderColor: P.beigeD }}>
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-black"
                              style={{ background: `linear-gradient(135deg,${P.navy},${P.navyMid})` }}>
                              {grade[0]}
                            </div>
                            <span className="text-sm font-black" style={{ color: P.navy }}>{grade} класс</span>
                          </div>
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                            style={{ background: P.beigeD, color: P.gray }}>{list.length} уч.</span>
                        </div>
                        {list.map(s => {
                          const initials = s.name.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()
                          const grad = GENDER_GRADS[s.gender] ?? `${P.navy},${P.navyMid}`
                          return (
                            <div key={s.id} className="flex items-center gap-3 px-5 py-3 border-b last:border-0"
                              style={{ borderColor: P.beige }}>
                              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-black flex-shrink-0"
                                style={{ background: `linear-gradient(135deg,${grad})` }}>
                                {initials}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-black truncate" style={{ color: P.navy }}>{s.name}</div>
                                {s.gender && <div className="text-[10px]" style={{ color: P.grayLt }}>{s.gender}</div>}
                              </div>
                              <div className="flex items-center gap-1 flex-shrink-0">
                                <Hash className="w-3 h-3" style={{ color: P.brownLt }} />
                                <span className="text-xs font-bold" style={{ color: P.brown }}>{s.studentCode}</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ))
                )}
              </div>

              {existingGrades.length > 0 && (
                <div className="px-5 py-3 border-t flex flex-wrap gap-1.5" style={{ borderColor: P.beigeD }}>
                  <button onClick={() => setSearch('')}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all"
                    style={{ borderColor: !search ? P.navy : P.beigeD, background: !search ? P.navy : P.white, color: !search ? P.white : P.gray }}>
                    Все
                  </button>
                  {existingGrades.map(g => (
                    <button key={g} onClick={() => setSearch(g)}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all"
                      style={{ borderColor: search === g ? P.navy : P.beigeD, background: search === g ? P.navy : P.white, color: search === g ? P.white : P.gray }}>
                      {g}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
