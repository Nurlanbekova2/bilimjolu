'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn, useSession } from 'next-auth/react'
import {
  GraduationCap, BookOpen, Award, Clock, Phone, Mail,
  CheckCircle2, ArrowLeft, Users, Loader2, ChevronRight,
  UserPlus, X, Search, Star, LogIn,
} from 'lucide-react'
import Dropdown from '@/app/components/Dropdown'

interface Teacher {
  id: string
  name: string
  subject: string
  experienceYears: number
  category: string
  createdAt: string
}

const CATEGORIES = ['I категория','II категория','Высшая категория','Без категории']
const SUBJECTS = [
  'Математика','Алгебра и геометрия','Физика','Химия','Биология',
  'История','География','Кыргызский язык','Кыргызская литература',
  'Русский язык','Русская литература','Английский язык','Информатика',
  'Физкультура','Музыка','Рисование','Технология','ОБЖ','Другой предмет',
]

const COLORS = ['#334155','#06b6d4','#10b981','#f59e0b','#ec4899','#3b82f6']
function avatarColor(name: string) {
  return COLORS[(name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % COLORS.length]
}
function initials(name: string) {
  return name.split(' ').slice(0,2).map(w => w[0]).join('').toUpperCase()
}

const CATEGORY_BADGE: Record<string, { bg: string; color: string }> = {
  'Высшая категория': { bg: 'rgba(217,119,6,0.15)',  color: '#fbbf24' },
  'I категория':      { bg: 'rgba(51,65,85,0.15)', color: '#cbd5e1' },
  'II категория':     { bg: 'rgba(59,130,246,0.15)', color: '#60a5fa' },
  'Без категории':    { bg: 'rgba(255,255,255,0.06)', color: '#A8A8C8' },
}

function InputField({ label, required, children }: {
  label: string; required?: boolean; children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-xs font-bold mb-1.5 text-[#A8A8C8] uppercase tracking-wide">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  )
}

export default function TeacherRegisterPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const [form, setForm] = useState({
    lastName:'', firstName:'', middleName:'', subject:'', teachingClass:'',
    experienceYears:'', category:'I категория', phone:'', email:'',
  })
  const [loading, setLoading]   = useState(false)
  const [success, setSuccess]   = useState(false)
  const [alreadyRegistered, setAlreadyRegistered] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState('')
  const [error, setError]       = useState('')
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [listLoading, setListLoading] = useState(true)
  const [search, setSearch]     = useState('')

  useEffect(() => { fetchTeachers() }, [])

  async function fetchTeachers() {
    setListLoading(true)
    try {
      const res = await fetch('/api/register/teacher')
      const data = await res.json()
      if (data.success) setTeachers(data.teachers)
    } catch { /* silent */ }
    setListLoading(false)
  }

  function set(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const accountEmail = session?.user?.email?.trim().toLowerCase() ?? ''
  const emailValue = form.email.trim() || accountEmail

  async function continueWithGoogle() {
    setError('')
    try {
      await signIn('google', { callbackUrl: '/register/teacher?continue=teacher-profile' }, {
        prompt: 'select_account',
        ...(emailValue ? { login_hint: emailValue } : {}),
      })
    } catch {
      setError('Не удалось открыть вход Google. Попробуйте ещё раз.')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.firstName.trim() || !form.lastName.trim()) return setError('Укажите имя и фамилию')
    if (!form.subject)       return setError('Выберите предмет')
    if (!form.teachingClass.trim()) return setError('Укажите класс или классы, в которых вы преподаёте')
    if (!form.experienceYears || !Number.isInteger(Number(form.experienceYears))) return setError('Укажите стаж целым числом лет')
    if (Number(form.experienceYears) < 0 || Number(form.experienceYears) > 60) return setError('Стаж должен быть от 0 до 60 лет')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) return setError('Введите корректный Google email')
    setLoading(true)
    try {
      const res = await fetch('/api/register/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, email: emailValue }),
      })
      const data = await res.json()
      if (data.success) {
        setSuccess(true)
        setAlreadyRegistered(Boolean(data.alreadyRegistered))
        setRegisteredEmail(emailValue)
        fetchTeachers()
      } else {
        setError(data.message || 'Ошибка при регистрации')
      }
    } catch {
      setError('Ошибка соединения с сервером')
    }
    setLoading(false)
  }

  const lowerSearch = search.toLowerCase()
  const filtered = teachers.filter(t =>
    !search ||
    t.name.toLowerCase().includes(lowerSearch) ||
    t.subject.toLowerCase().includes(lowerSearch)
  )

  const inputCls = `w-full px-3 py-2.5 rounded-xl text-sm font-medium outline-none transition-all
    bg-white/5 border border-white/10 text-white placeholder:text-[#A8A8C8]/50
    focus:border-[#334155]/60 focus:ring-2 focus:ring-[#334155]/20`

  return (
    <div className="min-h-screen flex" style={{ background: '#0f0f1e', fontFamily: 'var(--font-geist-sans,system-ui,sans-serif)' }}>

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
            { href:'/register/student', icon: GraduationCap, label:'Ученик',  active: false },
            { href:'/register/teacher', icon: BookOpen,      label:'Учитель', active: true  },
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

        {/* Stats strip */}
        <div className="px-3 py-4 space-y-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="rounded-xl px-4 py-3 flex items-center gap-3" style={{ background: 'rgba(51,65,85,0.12)', border: '1px solid rgba(51,65,85,0.2)' }}>
            <Users className="w-4 h-4 text-[#334155] flex-shrink-0" />
            <div>
              <div className="text-sm font-black text-white">{teachers.length}</div>
              <div className="text-[10px] text-[#A8A8C8]/60">учителей</div>
            </div>
          </div>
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
            <Link href="/register/student" className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#A8A8C8] hover:text-white transition-colors">Ученик</Link>
            <Link href="/register/teacher" className="px-3 py-1.5 rounded-lg text-xs font-black text-white" style={{ background: '#334155' }}>Учитель</Link>
            <Link href="/register"         className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#A8A8C8] hover:text-white transition-colors">Гость</Link>
          </nav>
        </header>

        {/* ── Content ── */}
        <div className="flex-1 p-5 lg:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto">

            {/* Page header */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-lg">
                  <UserPlus className="w-5 h-5 text-white" strokeWidth={2} />
                </div>
                <div>
                  <h1 className="text-xl font-black text-white">Регистрация учителя</h1>
                  <p className="text-sm text-[#A8A8C8] mt-0.5">Войдите через Google или заполните профиль вручную</p>
                </div>
              </div>
              <Link
                href={`/auth/login?callbackUrl=${encodeURIComponent('/ru/dashboard/teacher')}&email=${encodeURIComponent(form.email.trim())}`}
                className="inline-flex items-center gap-2 rounded-xl border border-blue-300/20 bg-blue-500/15 px-4 py-2.5 text-sm font-bold text-blue-100 transition hover:bg-blue-500/25"
              >
                <LogIn className="h-4 w-4" /> Уже есть аккаунт? Войти
              </Link>
            </div>

            <div className="grid lg:grid-cols-5 gap-6">

              {/* ── Form ── */}
              <div className="lg:col-span-2">
                <div className="rounded-2xl p-6" style={{ background: '#17172F', border: '1px solid rgba(255,255,255,0.06)' }}>

                  {/* Google account option */}
                  {!success && (
                    <div className="mb-5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <div className="mb-3 text-sm font-semibold text-white">Войти или привязать аккаунт Google</div>
                      <button type="button" onClick={() => void continueWithGoogle()}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white px-4 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-100">
                        <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"/><path fill="#FBBC05" d="M5.84 14.09A6.96 6.96 0 0 1 5.49 12c0-.72.13-1.43.35-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84Z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"/></svg>
                        {accountEmail ? 'Выбрать аккаунт Google' : 'Продолжить с Google'}
                      </button>
                      {accountEmail && <p className="mt-2 text-xs text-[#A8A8C8]">Подключён аккаунт: {accountEmail}. Заполните обязательные данные профиля ниже.</p>}
                    </div>
                  )}

                  {/* Success */}
                  {success && (
                    <div className="rounded-xl p-4 mb-5" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)' }}>
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: '#10b981' }} strokeWidth={2} />
                        <span className="font-black text-white text-sm">{alreadyRegistered ? 'Профиль уже зарегистрирован' : 'Заявка отправлена на проверку'}</span>
                      </div>
                      <div className="text-xs text-[#A8A8C8] mb-4">{session?.user ? 'Аккаунт привязан. После одобрения администратора кабинет будет доступен автоматически.' : `Заявка связана с ${registeredEmail}. Войдите через этот Google-аккаунт, чтобы открывать кабинет без повторной регистрации.`}</div>
                      {session?.user ? (
                        <button onClick={() => router.push('/ru/dashboard/teacher')} className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-black text-white transition-all hover:scale-105" style={{ background: 'linear-gradient(135deg,#334155,#5B8DEF)' }}>
                          <ChevronRight className="w-4 h-4" /> Открыть кабинет учителя
                        </button>
                      ) : (
                        <Link href={`/auth/login?callbackUrl=${encodeURIComponent('/ru/dashboard/teacher')}&email=${encodeURIComponent(registeredEmail)}`} className="flex w-fit items-center gap-2 rounded-xl px-4 py-2 text-sm font-black text-white transition-all hover:scale-105" style={{ background: 'linear-gradient(135deg,#334155,#5B8DEF)' }}>
                          <LogIn className="w-4 h-4" /> Войти через Google
                        </Link>
                      )}
                    </div>
                  )}

                  {/* Error */}
                  {error && (
                    <div className="flex items-start gap-2.5 rounded-xl p-3 mb-5 text-sm"
                      style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
                      <X className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <div>
                        <p>{error}</p>
                        {error.toLowerCase().includes('email уже использован') && (
                          <Link
                            href={`/auth/login?callbackUrl=${encodeURIComponent('/ru/dashboard/teacher')}&email=${encodeURIComponent(form.email.trim())}`}
                            className="mt-2 inline-flex items-center gap-2 font-bold text-white underline underline-offset-4 hover:text-blue-200"
                          >
                            <LogIn className="h-4 w-4" /> Войти с этим email
                          </Link>
                        )}
                      </div>
                    </div>
                  )}

                  {!success && <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <InputField label="Фамилия" required>
                        <input value={form.lastName} onChange={e => set('lastName', e.target.value)}
                          placeholder="Акматов" className={inputCls} />
                      </InputField>
                      <InputField label="Имя" required>
                        <input value={form.firstName} onChange={e => set('firstName', e.target.value)}
                          placeholder="Нурбек" className={inputCls} />
                      </InputField>
                    </div>

                    <InputField label="Отчество">
                      <input value={form.middleName} onChange={e => set('middleName', e.target.value)}
                        placeholder="Мырзабекович (необязательно)" className={inputCls} />
                    </InputField>

                    <InputField label="Предмет" required>
                      <Dropdown
                        value={form.subject}
                        onChange={(value) => set('subject', value)}
                        options={[
                          { value: '', label: '— Выберите предмет —' },
                          ...SUBJECTS.map(s => ({ value: s, label: s }))
                        ]}
                        required
                      />
                    </InputField>

                    <InputField label="Класс или классы преподавания" required>
                      <div className="relative">
                        <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A8C8]/50 pointer-events-none" />
                        <input required value={form.teachingClass} onChange={e => set('teachingClass', e.target.value)}
                          placeholder="Например: 5А, 6Б" className={inputCls + ' pl-9'} />
                      </div>
                    </InputField>

                    <div className="grid grid-cols-2 gap-3">
                      <InputField label="Стаж (лет)" required>
                        <div className="relative">
                          <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A8C8]/50 pointer-events-none" />
                          <input type="number" min="0" max="60" value={form.experienceYears}
                            onChange={e => set('experienceYears', e.target.value)}
                            placeholder="10" className={inputCls + ' pl-9'} />
                        </div>
                      </InputField>
                      <InputField label="Категория">
                        <Dropdown
                          value={form.category}
                          onChange={(value) => set('category', value)}
                          options={CATEGORIES.map(c => ({ value: c, label: c }))}
                        />
                      </InputField>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <InputField label="Телефон">
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A8C8]/50 pointer-events-none" />
                          <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                            placeholder="+996 700 000 000" className={inputCls + ' pl-9'} />
                        </div>
                      </InputField>
                      <InputField label="Google Email" required>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A8C8]/50 pointer-events-none" />
                          <input type="email" required value={form.email || accountEmail} onChange={e => set('email', e.target.value)}
                            placeholder="teacher@gmail.com" autoComplete="email"
                            className={inputCls + ' pl-9'} />
                        </div>
                      </InputField>
                    </div>

                    <button type="submit" disabled={loading}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-black text-sm text-white transition-all hover:scale-[1.02] active:scale-100 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                      style={{ background: 'linear-gradient(135deg,#334155,#5B8DEF)', boxShadow: '0 4px 20px rgba(51,65,85,0.4)' }}>
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4" />}
                      {loading ? 'Сохраняем...' : 'Зарегистрироваться'}
                    </button>

                    <p className="text-[11px] text-center text-[#A8A8C8]/50">
                      Регистрируясь, вы соглашаетесь с политикой конфиденциальности
                    </p>
                  </form>}
                </div>
              </div>

              {/* ── Teachers list ── */}
              <div className="lg:col-span-3">
                <div className="rounded-2xl overflow-hidden" style={{ background: '#17172F', border: '1px solid rgba(255,255,255,0.06)' }}>

                  {/* List header */}
                  <div className="px-5 py-4 flex items-center justify-between gap-3 flex-wrap"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#334155]" />
                      <span className="text-sm font-black text-white">Наши учителя</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-lg text-white"
                        style={{ background: '#334155' }}>{teachers.length}</span>
                    </div>
                    <div className="relative flex-1 min-w-[180px] max-w-xs">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#A8A8C8]/50 pointer-events-none" />
                      <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Поиск по имени или предмету..."
                        className="w-full pl-8 pr-3 py-2 rounded-xl text-sm outline-none text-white placeholder:text-[#A8A8C8]/40 transition-all"
                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }} />
                    </div>
                  </div>

                  {/* Cards grid */}
                  <div className="p-4 max-h-[560px] overflow-y-auto">
                    {listLoading && (
                      <div className="flex items-center justify-center py-16 gap-3 text-[#A8A8C8]/50">
                        <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
                      </div>
                    )}
                    {!listLoading && filtered.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-16 text-[#A8A8C8]/40">
                        <BookOpen className="w-10 h-10 mb-3 opacity-30" />
                        <div className="text-sm font-semibold">
                          {search ? `Ничего не найдено по «${search}»` : 'Нет зарегистрированных учителей'}
                        </div>
                        {search && <button onClick={() => setSearch('')} className="mt-2 text-xs text-[#334155] hover:underline">Сбросить</button>}
                      </div>
                    )}
                    {!listLoading && filtered.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {filtered.map(t => {
                          const badge = CATEGORY_BADGE[t.category] ?? CATEGORY_BADGE['Без категории']
                          return (
                            <div key={t.id}
                              className="rounded-xl p-4 transition-all hover:scale-[1.01]"
                              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                              <div className="flex items-start gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black text-white flex-shrink-0"
                                  style={{ background: avatarColor(t.name) }}>
                                  {initials(t.name)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm font-bold text-white truncate">{t.name}</div>
                                  <div className="text-xs text-[#A8A8C8]/60 truncate">{t.subject || '—'}</div>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg" style={{ background: badge.bg, color: badge.color }}>
                                  <Award className="w-2.5 h-2.5 inline mr-0.5" />{t.category}
                                </span>
                                {t.experienceYears > 0 && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg" style={{ background: 'rgba(255,255,255,0.06)', color: '#A8A8C8' }}>
                                    <Clock className="w-2.5 h-2.5 inline mr-0.5" />{t.experienceYears} лет
                                  </span>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  {!listLoading && filtered.length > 0 && (
                    <div className="px-5 py-3 flex items-center justify-between"
                      style={{ borderTop: '1px solid rgba(255,255,255,0.04)', background: 'rgba(255,255,255,0.01)' }}>
                      <span className="text-xs text-[#A8A8C8]/50">Показано {filtered.length} из {teachers.length}</span>
                      <div className="flex items-center gap-1 text-[10px] text-[#A8A8C8]/40">
                        <Star className="w-3 h-3" /> {teachers.filter(t => t.category === 'Высшая категория').length} высш. кат.
                      </div>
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
