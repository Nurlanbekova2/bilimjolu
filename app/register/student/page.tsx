'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  GraduationCap, User, Users, BookOpen, Mail, CheckCircle2,
  ArrowLeft, Loader2, Hash, Calendar, Search, ChevronRight,
  BookMarked, UserPlus, Filter, X,
} from 'lucide-react'
import Dropdown from '@/app/components/Dropdown'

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

const COLORS = ['#334155','#06b6d4','#10b981','#f59e0b','#ec4899','#3b82f6','#64748b','#14b8a6']
function avatarColor(name: string) {
  return COLORS[(name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % COLORS.length]
}
function initials(name: string) {
  return name.split(' ').slice(0,2).map(w => w[0]).join('').toUpperCase()
}

function InputField({ label, required, hint, children }: {
  label: string; required?: boolean; hint?: string; children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-xs font-bold mb-1.5 text-[#A8A8C8] uppercase tracking-wide">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
      {hint && <p className="text-[11px] mt-1 text-[#A8A8C8]/60">{hint}</p>}
    </div>
  )
}

export default function StudentRegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    lastName: '', firstName: '', middleName: '',
    grade: '', gender: '', birthYear: '', studentEmail: '', password: '', confirmPassword: '',
  })
  const [loading, setLoading]   = useState(false)
  const [success, setSuccess]   = useState<{ code: string } | null>(null)
  const [error, setError]       = useState('')
  const [students, setStudents] = useState<Student[]>([])
  const [listLoading, setListLoading] = useState(true)
  const [search, setSearch]     = useState('')

  useEffect(() => { fetchStudents() }, [])

  async function fetchStudents() {
    setListLoading(true)
    try {
      const res = await fetch('/api/register/student')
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
    if (!form.lastName.trim())  return setError('Укажите фамилию')
    const grade = normalizeGrade(form.grade)
    if (!grade) return setError('Укажите класс (например: 7А или 10Б)')
    setLoading(true)
    try {
      const res = await fetch('/api/register/student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form, grade,
          gender: form.gender === 'Мужской' ? 'male' : form.gender === 'Женский' ? 'female' : form.gender,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setSuccess({ code: data.studentCode ?? '' })
        setForm({ lastName:'', firstName:'', middleName:'', grade:'', gender:'', birthYear:'', studentEmail:'', password:'', confirmPassword:'' })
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

  const grades = Array.from(new Set(filtered.map(s => s.grade).filter(Boolean))).sort((a, b) => {
    const na = parseInt(a) || 0, nb = parseInt(b) || 0
    return na !== nb ? na - nb : a.localeCompare(b)
  })

  const inputCls = `w-full px-3 py-2.5 rounded-xl text-sm font-medium outline-none transition-all
    bg-white/5 border border-white/10 text-white placeholder:text-[#A8A8C8]/50
    focus:border-[#334155]/60 focus:ring-2 focus:ring-[#334155]/20`

  return (
    <div className="min-h-screen flex" style={{ background: '#0f0f1e', fontFamily: 'var(--font-geist-sans,system-ui,sans-serif)' }}>
      <datalist id="grade-hints">
        {GRADE_HINTS.map(g => <option key={g} value={g} />)}
      </datalist>

      {/* ── Sidebar ── */}
      <aside className="hidden lg:flex w-64 flex-col flex-shrink-0 h-screen sticky top-0"
        style={{ background: '#17172F', borderRight: '1px solid rgba(255,255,255,0.05)' }}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-lg">
            <GraduationCap className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <div>
            <div className="text-sm font-black text-white tracking-tight">Bilimjolu</div>
            <div className="text-[10px] text-[#A8A8C8] font-medium tracking-widest uppercase">Регистрация</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <p className="text-[10px] font-bold text-[#A8A8C8]/50 uppercase tracking-widest px-2 mb-2">Выберите тип</p>
          {[
            { href:'/register/student', icon: GraduationCap, label:'Ученик',  active: true  },
            { href:'/register/teacher', icon: BookOpen,      label:'Учитель', active: false },
            { href:'/register',         icon: Users,         label:'Гость',   active: false },
          ].map(({ href, icon: Icon, label, active }) => (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150
                ${active ? 'bg-[#334155] text-white shadow-md shadow-slate-900/40' : 'text-[#A8A8C8] hover:text-white hover:bg-white/8'}`}>
              <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={active ? 2.5 : 2} />
              {label}
              {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60" />}
            </Link>
          ))}
        </nav>

        {/* Back link */}
        <div className="px-3 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <Link href="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-[#A8A8C8] hover:text-white hover:bg-white/8 transition-all">
            <ArrowLeft className="w-4 h-4" />
            На главную
          </Link>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between px-5 py-4"
          style={{ background: '#17172F', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" strokeWidth={2} />
            </div>
            <span className="font-black text-white text-sm">Bilimjolu</span>
          </div>
          <nav className="flex items-center gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Link href="/register/student" className="px-3 py-1.5 rounded-lg text-xs font-black text-white" style={{ background: '#334155' }}>Ученик</Link>
            <Link href="/register/teacher" className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#A8A8C8] hover:text-white transition-colors">Учитель</Link>
            <Link href="/register"         className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#A8A8C8] hover:text-white transition-colors">Гость</Link>
          </nav>
        </header>

        {/* ── Content ── */}
        <div className="flex-1 p-5 lg:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto">

            {/* Page header */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-lg">
                <UserPlus className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
              <div>
                <h1 className="text-xl font-black text-white">Регистрация ученика</h1>
                <p className="text-sm text-[#A8A8C8] mt-0.5">Заполните данные ниже — войдите через Google после регистрации</p>
              </div>
            </div>

            <div className="grid lg:grid-cols-5 gap-6">

              {/* ── Form ── */}
              <div className="lg:col-span-2">
                <div className="rounded-2xl p-6" style={{ background: '#17172F', border: '1px solid rgba(255,255,255,0.06)' }}>

                  {/* Instruction banner */}
                  <div className="rounded-xl p-3 mb-5 text-xs leading-relaxed"
                    style={{ background: 'rgba(51,65,85,0.12)', border: '1px solid rgba(51,65,85,0.25)', color: '#e2e8f0' }}>
                    <span className="font-black">Как заполнять:</span><br/>
                    1. Введите Google email (для входа в кабинет)<br/>
                    2. Укажите класс: <strong>7А</strong>, <strong>10Б</strong><br/>
                    3. После регистрации — войдите через Google
                  </div>

                  {/* Success */}
                  {success && (
                    <div className="rounded-xl p-4 mb-5" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)' }}>
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: '#10b981' }} strokeWidth={2} />
                        <span className="font-black text-white text-sm">Регистрация прошла успешно!</span>
                      </div>
                      <div className="text-xs text-[#A8A8C8] mb-1">Ваш ID ученика:</div>
                      <div className="text-2xl font-black" style={{ color: '#10b981' }}>{success.code}</div>
                      <div className="text-xs text-[#A8A8C8] mt-2 mb-4">Сохраните этот код — он понадобится для связи профиля.</div>
                      <button
                        onClick={() => router.push(`/auth/login?callbackUrl=${encodeURIComponent('/welcome')}`)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black text-white transition-all hover:scale-105"
                        style={{ background: 'linear-gradient(135deg,#334155,#5B8DEF)' }}>
                        <ChevronRight className="w-4 h-4" /> Войти в личный кабинет
                      </button>
                    </div>
                  )}

                  {/* Error */}
                  {error && (
                    <div className="flex items-start gap-2.5 rounded-xl p-3 mb-5 text-sm"
                      style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
                      <X className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <InputField label="Фамилия" required>
                        <input value={form.lastName} onChange={e => set('lastName', e.target.value)}
                          placeholder="Акматов" className={inputCls} />
                      </InputField>
                      <InputField label="Имя" required>
                        <input value={form.firstName} onChange={e => set('firstName', e.target.value)}
                          placeholder="Айдар" className={inputCls} />
                      </InputField>
                    </div>

                    <InputField label="Отчество">
                      <input value={form.middleName} onChange={e => set('middleName', e.target.value)}
                        placeholder="Нурбекович (необязательно)" className={inputCls} />
                    </InputField>

                    <InputField label="Google Email для входа" required>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A8C8]/50 pointer-events-none" />
                        <input type="email" required value={form.studentEmail}
                          onChange={e => set('studentEmail', e.target.value)}
                          placeholder="student@gmail.com" autoComplete="email"
                          className={inputCls + ' pl-9'} />
                      </div>
                    </InputField>

                    <InputField label="Класс" required hint="Например: 7А, 10Б или 11В">
                      <div className="relative">
                        <BookMarked className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A8C8]/50 pointer-events-none" />
                        <input list="grade-hints" value={form.grade}
                          onChange={e => set('grade', e.target.value)}
                          onBlur={() => set('grade', normalizeGrade(form.grade))}
                          placeholder="7А, 10Б..." autoComplete="off"
                          className={inputCls + ' pl-9'} />
                      </div>
                    </InputField>

                    <div className="grid grid-cols-2 gap-3">
                      <InputField label="Пол">
                        <Dropdown
                          value={form.gender}
                          onChange={(value) => set('gender', value)}
                          options={[
                            { value: '', label: '— Не указан —' },
                            { value: 'male', label: 'Мужской' },
                            { value: 'female', label: 'Женский' }
                          ]}
                        />
                      </InputField>
                      <InputField label="Год рождения">
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A8C8]/50 pointer-events-none" />
                          <input type="number" min="2003" max="2022" value={form.birthYear}
                            onChange={e => set('birthYear', e.target.value)}
                            placeholder="2012" className={inputCls + ' pl-9'} />
                        </div>
                      </InputField>
                    </div>

                    <button type="submit" disabled={loading}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-black text-sm text-white transition-all hover:scale-[1.02] active:scale-100 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                      style={{ background: 'linear-gradient(135deg,#334155,#5B8DEF)', boxShadow: '0 4px 20px rgba(51,65,85,0.4)' }}>
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <User className="w-4 h-4" />}
                      {loading ? 'Сохраняем...' : 'Зарегистрироваться'}
                    </button>

                    <p className="text-[11px] text-center text-[#A8A8C8]/50">
                      Регистрируясь, вы соглашаетесь с политикой конфиденциальности
                    </p>
                  </form>
                </div>
              </div>

              {/* ── Students list ── */}
              <div className="lg:col-span-3">
                <div className="rounded-2xl overflow-hidden" style={{ background: '#17172F', border: '1px solid rgba(255,255,255,0.06)' }}>

                  {/* List header */}
                  <div className="px-5 py-4 flex items-center justify-between gap-3 flex-wrap"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#334155]" />
                      <span className="text-sm font-black text-white">Список учеников</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-lg text-white"
                        style={{ background: '#334155' }}>{students.length}</span>
                    </div>
                    <div className="relative flex-1 min-w-[180px] max-w-xs">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#A8A8C8]/50 pointer-events-none" />
                      <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Поиск..."
                        className="w-full pl-8 pr-3 py-2 rounded-xl text-sm outline-none text-white placeholder:text-[#A8A8C8]/40 transition-all"
                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }} />
                    </div>
                  </div>

                  {/* Table header */}
                  <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-4 px-5 py-2.5"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: 'rgba(255,255,255,0.02)' }}>
                    {['Ученик','Класс','Код','Пол'].map(h => (
                      <div key={h} className="text-[10px] font-bold text-[#A8A8C8]/50 uppercase tracking-wide">{h}</div>
                    ))}
                  </div>

                  {/* Rows */}
                  <div className="max-h-[520px] overflow-y-auto divide-y divide-white/[0.03]">
                    {listLoading && (
                      <div className="flex items-center justify-center py-16 gap-3 text-[#A8A8C8]/50">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="text-sm">Загрузка...</span>
                      </div>
                    )}
                    {!listLoading && filtered.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-16 text-[#A8A8C8]/40">
                        <BookOpen className="w-10 h-10 mb-3 opacity-30" />
                        <div className="text-sm font-semibold">
                          {search ? `Ничего не найдено по «${search}»` : 'Нет зарегистрированных учеников'}
                        </div>
                        {search && <button onClick={() => setSearch('')} className="mt-2 text-xs text-[#334155] hover:underline">Сбросить</button>}
                      </div>
                    )}
                    {!listLoading && grades.map(grade => {
                      const gradeStudents = filtered.filter(s => s.grade === grade)
                      return (
                        <React.Fragment key={grade}>
                          <div className="px-5 py-2 flex items-center gap-2"
                            style={{ background: 'rgba(51,65,85,0.06)' }}>
                            <BookMarked className="w-3 h-3 text-[#334155]" />
                            <span className="text-xs font-black text-[#334155]">{grade} класс</span>
                            <span className="text-[10px] text-[#A8A8C8]/50 ml-1">{gradeStudents.length} уч.</span>
                          </div>
                          {gradeStudents.map(s => (
                            <div key={s.id}
                              className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-4 px-5 py-3 hover:bg-white/[0.02] transition-colors"
                              style={{ borderTop: '1px solid rgba(255,255,255,0.03)' }}>
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                                  style={{ background: avatarColor(s.name) }}>
                                  {initials(s.name)}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-sm font-bold text-white truncate">{s.name}</div>
                                  <div className="text-[10px] text-[#A8A8C8]/50">
                                    {new Date(s.createdAt).toLocaleDateString('ru-RU')}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center">
                                <span className="text-xs font-bold px-2 py-0.5 rounded-lg" style={{ background: 'rgba(51,65,85,0.15)', color: '#cbd5e1' }}>
                                  {s.grade}
                                </span>
                              </div>
                              <div className="flex items-center">
                                {s.studentCode
                                  ? <span className="flex items-center gap-1 text-xs font-mono font-bold px-2 py-0.5 rounded-lg" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>
                                      <Hash className="w-2.5 h-2.5" />{s.studentCode}
                                    </span>
                                  : <span className="text-xs text-[#A8A8C8]/30">—</span>}
                              </div>
                              <div className="flex items-center text-xs text-[#A8A8C8]/60">
                                {s.gender === 'male' ? '👦' : s.gender === 'female' ? '👧' : '—'}
                              </div>
                            </div>
                          ))}
                        </React.Fragment>
                      )
                    })}
                  </div>

                  {/* Footer */}
                  {!listLoading && filtered.length > 0 && (
                    <div className="px-5 py-3 flex items-center justify-between"
                      style={{ borderTop: '1px solid rgba(255,255,255,0.04)', background: 'rgba(255,255,255,0.01)' }}>
                      <span className="text-xs text-[#A8A8C8]/50">
                        Показано {filtered.length} из {students.length}
                      </span>
                      {search && (
                        <button onClick={() => setSearch('')}
                          className="text-xs text-[#334155] hover:underline flex items-center gap-1">
                          <X className="w-3 h-3" /> Сбросить фильтр
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
