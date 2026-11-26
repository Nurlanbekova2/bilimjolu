'use client'

import { GraduationCap, Users, BookOpen, BarChart3, CreditCard, Bell, Settings, LogOut, Calendar, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function AdminDashboardPage() {
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-200 flex flex-col z-40">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">Bilimjolu</div>
            <div className="text-xs text-slate-400">Администратор</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {[
            { icon: BarChart3, label: 'Дашборд', active: true },
            { icon: Users, label: 'Ученики', active: false },
            { icon: BookOpen, label: 'Учителя', active: false },
            { icon: Calendar, label: 'Расписание', active: false },
            { icon: CreditCard, label: 'Финансы', active: false },
            { icon: Bell, label: 'Уведомления', active: false },
            { icon: Settings, label: 'Настройки', active: false },
          ].map(({ icon: Icon, label, active }) => (
            <button
              key={label}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
                active
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4.5 h-4.5 shrink-0" strokeWidth={2} />
              {label}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4.5 h-4.5 shrink-0" strokeWidth={2} />
            Выйти
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Добро пожаловать 👋</h1>
          <p className="text-slate-500 mt-1">Панель управления школой Bilimjolu</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-5 mb-8">
          {[
            { label: 'Учеников', value: '487', icon: Users, color: 'text-indigo-600 bg-indigo-50', change: '+12' },
            { label: 'Учителей', value: '34', icon: BookOpen, color: 'text-violet-600 bg-violet-50', change: '+2' },
            { label: 'Посещаемость', value: '96%', icon: TrendingUp, color: 'text-emerald-600 bg-emerald-50', change: '+1%' },
            { label: 'Платежей сегодня', value: '18', icon: CreditCard, color: 'text-sky-600 bg-sky-50', change: '+5' },
          ].map(({ label, value, icon: Icon, color, change }) => (
            <div key={label} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${color.split(' ')[1]}`}>
                <Icon className={`w-5 h-5 ${color.split(' ')[0]}`} strokeWidth={2} />
              </div>
              <div className="text-2xl font-bold text-slate-900">{value}</div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-sm text-slate-400">{label}</span>
                <span className="text-xs text-emerald-600 font-medium">{change}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Content grid */}
        <div className="grid grid-cols-3 gap-5">
          {/* Recent activity */}
          <div className="col-span-2 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Последние события</h2>
            <div className="space-y-3">
              {[
                { text: 'Новая заявка на поступление — Айгерим К.', time: '10 мин назад', type: 'success' },
                { text: 'Оплата за обучение — 5 000 KGS', time: '25 мин назад', type: 'success' },
                { text: 'Расписание 7Б изменено на вторник', time: '1 час назад', type: 'warn' },
                { text: 'Добавлен новый учитель — Марат А.', time: '2 часа назад', type: 'success' },
                { text: '3 ученика отсутствуют без причины', time: '3 часа назад', type: 'warn' },
              ].map(({ text, time, type }) => (
                <div key={text} className="flex items-start gap-3 py-2.5 border-b border-slate-50 last:border-0">
                  {type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" strokeWidth={2} />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" strokeWidth={2} />
                  )}
                  <div className="flex-1">
                    <div className="text-sm text-slate-700">{text}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Быстрые действия</h2>
            <div className="space-y-2">
              {[
                { label: 'Добавить ученика', icon: Users },
                { label: 'Создать расписание', icon: Calendar },
                { label: 'Выставить счёт', icon: CreditCard },
                { label: 'Отправить уведомление', icon: Bell },
                { label: 'Создать отчёт', icon: BarChart3 },
              ].map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 transition-colors text-left"
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
