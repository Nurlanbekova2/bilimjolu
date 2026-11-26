'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  GraduationCap, BookOpen, Award, Clock, Phone, Mail,
  CheckCircle2, ArrowLeft, Users, Star, Loader2,
} from 'lucide-react'

const P = {
  navy: '#1A2744', navyMid: '#243358', brown: '#8B6F47',
  brownLt: '#C4A882', beige: '#FAF8F5', beigeM: '#F0EBE1',
  beigeD: '#E2D9CB', cream: '#FFF9F0', gray: '#6B6860',
  grayLt: '#A09D97', white: '#FFFFFF',
}

interface Teacher {
  id: string
  name: string
  subject: string
  experienceYears: number
  category: string
  createdAt: string
}

const CATEGORIES = ['I категория', 'II категория', 'Высшая категория', 'Без категории']
const SUBJECTS = [
  'Математика', 'Алгебра и геометрия', 'Физика', 'Химия', 'Биология',
  'История', 'География', 'Кыргызский язык', 'Кыргызская литература',
  'Русский язык', 'Русская литература', 'Английский язык', 'Информатика',
  'Физкультура', 'Музыка', 'Рисование', 'Технология', 'ОБЖ', 'Другой предмет',
]

function InputField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-bold mb-1.5" style={{ color: P.navy }}>
        {label} {required && <span style={{ color: '#C0392B' }}>*</span>}
      </label>
      {children}
    </div>
  )
}

const inputCls = 'w-full px-4 py-2.5 rounded-xl border text-sm font-medium outline-none transition-all focus:border-[#1A2744] focus:ring-2 focus:ring-[#1A2744]/10'
const inputStyle = { borderColor: '#E2D9CB', background: '#FAF8F5', color: '#1A2744' }

export default function TeacherRegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    lastName: '', firstName: '', middleName: '', subject: '',
    experienceYears: '', category: 'I категория', phone: '', email: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [listLoading, setListLoading] = useState(true)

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.firstName.trim() || !form.lastName.trim()) return setError('Укажите имя и фамилию')
    if (!form.subject) return setError('Выберите предмет')
    if (!form.experienceYears || isNaN(Number(form.experienceYears))) return setError('Укажите стаж в годах')
    if (Number(form.experienceYears) < 0 || Number(form.experienceYears) > 60) return setError('Стаж должен быть от 0 до 60 лет')
    setLoading(true)
    try {
      const res = await fetch('/api/register/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        setSuccess(true)
        setForm({ lastName: '', firstName: '', middleName: '', subject: '', experienceYears: '', category: 'I категория', phone: '', email: '' })
        fetchTeachers()
      } else {
        setError(data.message || 'Ошибка при регистрации')
      }
    } catch {
      setError('Ошибка соединения с сервером')
    }
    setLoading(false)
  }

  return (
    <div className="page-enter min-h-screen" style={{ background: P.beige }}>
      <header className="border-b" style={{ background: P.white, borderColor: P.beigeD }}>
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow"
              style={{ background: `linear-gradient(135deg,${P.navy},${P.navyMid})` }}>
              <GraduationCap className="text-white" strokeWidth={2} style={{ width: 18, height: 18 }} />
            </div>
            <span className="font-black text-base" style={{ color: P.navy }}>Bilimjolu</span>
          </Link>
          <div className="flex items-center gap-3">
            <nav className="flex items-center gap-1 rounded-xl border p-1" style={{ borderColor: P.beigeD, background: P.white }}>
              <Link href="/register/student" className="rounded-lg px-3 py-2 text-sm font-bold" style={{ color: P.navy }}>Ученик</Link>
              <Link href="/register/teacher" className="rounded-lg px-3 py-2 text-sm font-black" style={{ background: P.navy, color: P.white }}>Учитель</Link>
            </nav>
            <Link href="/" className="flex items-center gap-1.5 text-sm font-medium" style={{ color: P.gray }}>
              <ArrowLeft className="w-4 h-4" />
              На главную
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-5 gap-8">

          {/* Form */}
          <div className="lg:col-span-3">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border mb-4"
                style={{ background: P.cream, borderColor: P.beigeD, color: P.brown }}>
                <Award className="w-3.5 h-3.5" />
                Регистрация учителя
              </div>
              <h1 className="text-3xl font-black mb-2" style={{ color: P.navy }}>
                Зарегистрироваться как учитель
              </h1>
              <p className="text-sm leading-relaxed" style={{ color: P.gray }}>
                После регистрации ваше имя появится на главной странице школы в разделе «Наши учителя».
              </p>
            </div>

            {success && (
              <div className="flex items-start gap-3 p-4 rounded-2xl border mb-6"
                style={{ background: '#F0FDF4', borderColor: '#86EFAC' }}>
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" strokeWidth={2} />
                <div>
                  <div className="font-bold text-green-800">Регистрация прошла успешно!</div>
                  <div className="text-sm text-green-700 mt-0.5">Ваши данные сохранены.</div>
                  <div className="text-xs text-green-600 mt-1">Для входа используйте указанный Google email.</div>
                  <button type="button"
                    onClick={() => router.push(`/auth/login?callbackUrl=${encodeURIComponent('/ru/dashboard/teacher')}`)}
                    className="inline-flex mt-3 px-4 py-2 rounded-xl text-sm font-bold text-white"
                    style={{ background: P.navy }}>
                    Войти в личный кабинет
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-2xl border mb-6 text-sm font-medium"
                style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#991B1B' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <InputField label="Фамилия" required>
                  <input value={form.lastName} onChange={e => set('lastName', e.target.value)}
                    placeholder="Акматов" className={inputCls} style={inputStyle} />
                </InputField>
                <InputField label="Имя" required>
                  <input value={form.firstName} onChange={e => set('firstName', e.target.value)}
                    placeholder="Нурбек" className={inputCls} style={inputStyle} />
                </InputField>
              </div>

              <InputField label="Отчество">
                <input value={form.middleName} onChange={e => set('middleName', e.target.value)}
                  placeholder="Мырзабекович (необязательно)" className={inputCls} style={inputStyle} />
              </InputField>

              <InputField label="Предмет" required>
                <select value={form.subject} onChange={e => set('subject', e.target.value)}
                  className={inputCls} style={inputStyle}>
                  <option value="">— Выберите предмет —</option>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </InputField>

              <div className="grid sm:grid-cols-2 gap-4">
                <InputField label="Стаж работы (лет)" required>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: P.brownLt }} />
                    <input type="number" min="0" max="60" value={form.experienceYears}
                      onChange={e => set('experienceYears', e.target.value)}
                      placeholder="10" className={inputCls + ' pl-10'} style={inputStyle} />
                  </div>
                </InputField>
                <InputField label="Категория">
                  <select value={form.category} onChange={e => set('category', e.target.value)}
                    className={inputCls} style={inputStyle}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </InputField>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <InputField label="Телефон">
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: P.brownLt }} />
                    <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                      placeholder="+996 700 000 000" className={inputCls + ' pl-10'} style={inputStyle} />
                  </div>
                </InputField>
                <InputField label="Email для входа через Google" required>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: P.brownLt }} />
                    <input type="email" required value={form.email} onChange={e => set('email', e.target.value)}
                      placeholder="teacher@gmail.com" autoComplete="email"
                      className={inputCls + ' pl-10'} style={inputStyle} />
                  </div>
                </InputField>
              </div>

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-base shadow-lg transition-all hover:-translate-y-0.5 disabled:opacity-60"
                style={{ background: `linear-gradient(135deg,${P.navy},${P.navyMid})`, color: P.white }}>
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Award className="w-5 h-5" />}
                {loading ? 'Сохраняем...' : 'Зарегистрироваться'}
              </button>

              <p className="text-xs text-center" style={{ color: P.grayLt }}>
                Регистрируясь, вы соглашаетесь с политикой конфиденциальности школы
              </p>
            </form>
          </div>

          {/* Teachers list */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border overflow-hidden sticky top-24"
              style={{ background: P.white, borderColor: P.beigeD }}>
              <div className="px-5 py-4 border-b flex items-center justify-between"
                style={{ borderColor: P.beigeD, background: P.beigeM }}>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" style={{ color: P.brown }} />
                  <span className="font-black text-sm" style={{ color: P.navy }}>Наши учителя</span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full"
                  style={{ background: P.navy, color: P.white }}>{teachers.length}</span>
              </div>

              <div className="divide-y max-h-[520px] overflow-y-auto">
                {listLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin" style={{ color: P.brownLt }} />
                  </div>
                ) : teachers.length === 0 ? (
                  <div className="py-12 text-center">
                    <BookOpen className="w-10 h-10 mx-auto mb-3" style={{ color: P.beigeD }} />
                    <div className="text-sm font-medium" style={{ color: P.grayLt }}>
                      Пока нет зарегистрированных учителей.
                    </div>
                    <div className="text-xs mt-1" style={{ color: P.grayLt }}>Будьте первым!</div>
                  </div>
                ) : (
                  teachers.map((t, i) => {
                    const initials = t.name.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()
                    const grads = [`${P.navy},${P.navyMid}`, `${P.brown},${P.brownLt}`, '#2D5A2D,#1A3A1A', '#7A5A2E,#9A7A4E']
                    const grad = grads[i % grads.length]
                    return (
                      <div key={t.id} className="flex items-center gap-3 px-5 py-3.5">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-black flex-shrink-0 shadow"
                          style={{ background: `linear-gradient(135deg,${grad})` }}>
                          {initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-black truncate" style={{ color: P.navy }}>{t.name}</div>
                          <div className="text-xs font-medium mt-0.5" style={{ color: P.brown }}>{t.subject}</div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="flex items-center gap-1 justify-end">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" strokeWidth={0} />
                            <span className="text-xs font-black" style={{ color: P.navy }}>{t.experienceYears} л.</span>
                          </div>
                          <div className="text-[10px] mt-0.5" style={{ color: P.grayLt }}>{t.category}</div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
