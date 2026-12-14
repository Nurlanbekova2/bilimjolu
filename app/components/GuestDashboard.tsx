'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Home, Library, Bell, MapPin, Menu, X, GraduationCap, LogOut } from 'lucide-react'
import { LogoutButton } from '@/components/LogoutButton'
import RoleSwitcher from '@/app/components/RoleSwitcher'

type Locale = 'ru' | 'kg' | 'en'
type NavId = 'home' | 'library' | 'news' | 'map'

interface GuestDashboardProps {
  lang: Locale
  availableRoles?: Array<'student' | 'teacher' | 'guest'>
  currentRole?: 'student' | 'teacher' | 'guest'
}

const T = {
  ru: {
    appName: 'Bilimjolu',
    appSub: 'Smart School',
    guest: 'Гость',
    welcome: 'Добро пожаловать!',
    welcomeSub: 'Ознакомьтесь с нашей школой',
    nav: {
      home: 'Главная',
      library: 'Библиотека',
      news: 'Новости',
      map: 'Карта школы',
    },
    aboutSchool: 'О школе Bilimjolu',
    aboutText: 'Bilimjolu - современная образовательная платформа, которая объединяет учителей, учеников и родителей.',
    stats: {
      students: 'Учеников',
      teachers: 'Учителей',
      events: 'Мероприятий',
    },
    info: {
      title: 'Информация для посетителей',
      text: 'Вы находитесь в гостевом режиме. Для доступа к персональным данным (оценки, достижения, расписание) необходимо зарегистрироваться как ученик.',
    },
    logout: 'Выйти',
  },
  kg: {
    appName: 'Bilimjolu',
    appSub: 'Smart School',
    guest: 'Конок',
    welcome: 'Кош келдиңиз!',
    welcomeSub: 'Биздин мектеп менен таанышыңыз',
    nav: {
      home: 'Башкы',
      library: 'Китепкана',
      news: 'Жаңылыктар',
      map: 'Мектеп картасы',
    },
    aboutSchool: 'Bilimjolu мектеби жөнүндө',
    aboutText: 'Bilimjolu - мугалимдерди, окуучуларды жана ата-энелерди бириктирген заманбап билим берүү платформасы.',
    stats: {
      students: 'Окуучулар',
      teachers: 'Мугалимдер',
      events: 'Иш-чаралар',
    },
    info: {
      title: 'Конок үчүн маалымат',
      text: 'Сиз конок режиминдесиз. Жеке маалыматтарга (баалар, жетишкендиктер, график) кирүү үчүн окуучу катары катталуу керек.',
    },
    logout: 'Чыгуу',
  },
  en: {
    appName: 'Bilimjolu',
    appSub: 'Smart School',
    guest: 'Guest',
    welcome: 'Welcome!',
    welcomeSub: 'Explore our school',
    nav: {
      home: 'Home',
      library: 'Library',
      news: 'News',
      map: 'School Map',
    },
    aboutSchool: 'About Bilimjolu School',
    aboutText: 'Bilimjolu is a modern educational platform that connects teachers, students and parents.',
    stats: {
      students: 'Students',
      teachers: 'Teachers',
      events: 'Events',
    },
    info: {
      title: 'Information for visitors',
      text: 'You are in guest mode. To access personal data (grades, achievements, schedule) you need to register as a student.',
    },
    logout: 'Log out',
  },
}

export default function GuestDashboard({ lang, availableRoles = [], currentRole = 'guest' }: GuestDashboardProps) {
  const t = T[lang]
  const [active, setActive] = useState<NavId>('home')
  const [sideOpen, setSideOpen] = useState(false)

  const navItems: { id: NavId; icon: React.ElementType; label: string }[] = [
    { id: 'home', icon: Home, label: t.nav.home },
    { id: 'library', icon: Library, label: t.nav.library },
    { id: 'news', icon: Bell, label: t.nav.news },
    { id: 'map', icon: MapPin, label: t.nav.map },
  ]

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside
      className={`${
        mobile ? 'fixed inset-0 z-50 bg-slate-900' : 'hidden lg:block w-64 min-w-[256px] h-screen sticky top-0'
      } bg-gradient-to-b from-slate-900 to-slate-800 text-white`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl bg-gradient-to-br from-slate-700 to-slate-600">
          📘
        </div>
        <div>
          <div className="text-sm font-black">{t.appName}</div>
          <div className="text-[9px] font-semibold tracking-wider uppercase text-slate-400">
            {t.appSub}
          </div>
        </div>
        {mobile && (
          <button onClick={() => setSideOpen(false)} className="ml-auto p-2">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map(({ id, icon: Icon, label }) => {
          const hasRoute = ['library', 'news', 'map'].includes(id)
          
          if (hasRoute) {
            const route = id === 'news' ? '/news' : `/${lang}/${id}`
            return (
              <Link
                key={id}
                href={route}
                onClick={() => setSideOpen(false)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  active === id
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
                {label}
              </Link>
            )
          }

          return (
            <button
              key={id}
              onClick={() => {
                setActive(id)
                setSideOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active === id
                  ? 'bg-white/10 text-white'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
              {label}
            </button>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-4">
        <LogoutButton
          label={t.logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all"
        />
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Mobile Sidebar */}
      {sideOpen && <Sidebar mobile />}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-20 flex items-center gap-3 px-5 py-4 bg-white border-b border-slate-200 shadow-sm">
          <button
            className="lg:hidden p-2 rounded-xl transition-colors hover:bg-slate-100 text-slate-600"
            onClick={() => setSideOpen(!sideOpen)}
          >
            {sideOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center shadow-md">
              <GraduationCap className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-sm font-black text-slate-900">{t.appName}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Role Switcher */}
            {availableRoles.length > 1 && (
              <RoleSwitcher 
                currentRole={currentRole} 
                availableRoles={availableRoles}
                lang={lang}
              />
            )}

            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-slate-100 to-slate-50 border border-slate-200 shadow-sm">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-slate-500 to-slate-600 flex items-center justify-center shadow-md">
                <span className="text-[10px] font-black text-white">👤</span>
              </div>
              <div className="hidden sm:block">
                <div className="text-xs font-black text-slate-900 leading-none">{t.guest}</div>
                <div className="text-[9px] text-slate-500 leading-none mt-0.5 font-semibold">
                  bilimjolu.kg
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-5 lg:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Welcome */}
            <div className="relative overflow-hidden rounded-2xl px-7 py-7 bg-gradient-to-br from-slate-800 to-slate-900 text-white shadow-xl">
              <div className="relative z-10">
                <h1 className="text-2xl font-black leading-tight">{t.welcome}</h1>
                <p className="text-white/65 text-sm mt-1">{t.welcomeSub}</p>
              </div>
              <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/5" />
            </div>

            {/* Info banner */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
              <div className="flex items-start gap-3">
                <div className="text-2xl">ℹ️</div>
                <div>
                  <h3 className="text-sm font-bold text-blue-900">{t.info.title}</h3>
                  <p className="text-xs text-blue-700 mt-1">{t.info.text}</p>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: '👥', val: '1 250', label: t.stats.students, color: '#06b6d4' },
                { icon: '👨‍🏫', val: '85', label: t.stats.teachers, color: '#10b981' },
                { icon: '📅', val: '12', label: t.stats.events, color: '#f59e0b' },
              ].map(({ icon, val, label, color }) => (
                <div key={label} className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                      style={{ background: `${color}18` }}
                    >
                      {icon}
                    </div>
                    <div>
                      <div className="text-xl font-black text-slate-900">{val}</div>
                      <div className="text-xs text-slate-600">{label}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* About */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-black text-slate-900 mb-3">{t.aboutSchool}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{t.aboutText}</p>
            </div>

            {/* School Address */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-2xl flex-shrink-0">
                  📍
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 mb-2">
                    {lang === 'kg' ? 'Дарек' : lang === 'en' ? 'Address' : 'Адрес'}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mb-2">
                    {lang === 'kg' 
                      ? 'Ауэзов көчөсү, 23, Бишкек, Кыргызстан' 
                      : lang === 'en' 
                      ? '23 Auezov Street, Bishkek, Kyrgyzstan'
                      : 'ул. Ауэзова, 23, Бишкек, Кыргызстан'}
                  </p>
                  <div className="text-xs text-slate-500">
                    {lang === 'kg' 
                      ? 'Иш убактысы: Дүйшөмбү - Жума, 8:00 - 17:00' 
                      : lang === 'en' 
                      ? 'Working hours: Monday - Friday, 8:00 - 17:00'
                      : 'Время работы: Понедельник - Пятница, 8:00 - 17:00'}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link
                href={`/${lang}/library`}
                className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition-shadow group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                    📚
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{t.nav.library}</div>
                    <div className="text-xs text-slate-500">
                      {lang === 'kg' ? 'Китептерди көрүү' : lang === 'en' ? 'Browse books' : 'Просмотр книг'}
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href={`/${lang}/map`}
                className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition-shadow group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                    🗺️
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{t.nav.map}</div>
                    <div className="text-xs text-slate-500">
                      {lang === 'kg' ? 'Мектепти табуу' : lang === 'en' ? 'Find the school' : 'Найти школу'}
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
