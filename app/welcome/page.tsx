"use client"

import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ArrowRight, GraduationCap } from 'lucide-react'

/** Shown right after registration; "Войти на сайт" opens the student cabinet. */
export default function WelcomePage() {
  const router = useRouter()
  const { data: session } = useSession()
  const firstName = session?.user?.name?.trim().split(/\s+/)[0] ?? ''
  const [roleAssigned, setRoleAssigned] = useState(false)

  useEffect(() => {
    // Check for pending role in localStorage
    const pendingRole = localStorage.getItem('pending_role')
    if (pendingRole && ['guest', 'student', 'teacher'].includes(pendingRole)) {
      sessionStorage.setItem('selectedRole', pendingRole)
    } else {
      sessionStorage.removeItem('selectedRole')
    }
    
    if (pendingRole && session?.user?.id && !roleAssigned) {
      // Assign the role
      fetch('/api/auth/assign-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: pendingRole }),
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            console.log('Role assigned:', pendingRole)
            localStorage.removeItem('pending_role')
            setRoleAssigned(true)
          }
        })
        .catch(err => console.error('Failed to assign role:', err))
    }
  }, [session, roleAssigned])

  const handleCardClick = () => {
    // cabinet in the language the visitor last used (cookie set by the proxy)
    const lang = document.cookie.match(/(?:^|; )lang=(ru|kg|en)/)?.[1] ?? 'ru'
    const selectedRole = sessionStorage.getItem('selectedRole')
    if (selectedRole === 'guest') {
      sessionStorage.removeItem('selectedRole')
      router.push(`/${lang}/dashboard?role=guest`)
      return
    }
    if (selectedRole === 'teacher') {
      sessionStorage.removeItem('selectedRole')
      router.push(`/${lang}/dashboard/teacher`)
      return
    }
    if (selectedRole === 'student') {
      sessionStorage.removeItem('selectedRole')
      router.push(`/${lang}/dashboard?role=student`)
      return
    }
    router.push(`/${lang}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-pink-50 p-6">
      {/* Анимированный фон */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-64 h-64 bg-slate-300/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-80 h-80 bg-blue-300/20 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.6, 0.3, 0.6],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
          }}
        />
      </div>

      {/* Основной контент */}
      <div className="relative z-10 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-screen py-12">
        {/* Карточка с картинкой школы */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-4xl mb-16"
      >
        <motion.div
          onClick={handleCardClick}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="bg-white rounded-3xl shadow-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-slate-200/60"
        >
          {/* Верхняя часть - Картинка школы */}
          <div className="relative h-80 overflow-hidden bg-gradient-to-br from-slate-500 via-slate-500 to-blue-500">
            {/* Картинка школы (если есть) */}
            <img 
              src="/images/school-building.jpg" 
              alt="Bilimjolu School"
              className="w-full h-full object-cover absolute inset-0 opacity-90"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            
            {/* Декоративные элементы */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-600/70 via-slate-600/60 to-blue-600/70" />
            
            {/* Иконка школы (показывается всегда или если нет картинки) */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
                className="text-9xl opacity-80"
              >
                <GraduationCap className="h-28 w-28 text-white" />
              </motion.div>
            </div>

            {/* Узоры */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-48 translate-x-48" />
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-white/5 rounded-full translate-y-36 -translate-x-36" />
            
            {/* Бейдж */}
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute top-6 left-6 bg-white/20 backdrop-blur-md px-5 py-2 rounded-full border border-white/40"
            >
              <span className="text-white text-sm font-medium flex items-center gap-2">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <GraduationCap className="h-4 w-4" /> Private School · Bishkek
              </span>
            </motion.div>
          </div>

          {/* Нижняя часть - Контент */}
          <div className="p-10 text-center bg-gradient-to-b from-white to-slate-50/30">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              {/* Заголовок */}
              <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-slate-600 via-slate-600 to-blue-600 bg-clip-text text-transparent">
                {firstName ? `Добро пожаловать, ${firstName}!` : 'Добро пожаловать!'}
              </h1>

              {/* Подзаголовок */}
              <p className="text-2xl font-semibold text-gray-800 mb-3">
                Регистрация в Bilimjolu завершена
              </p>

              {/* Слоган */}
              <p className="text-lg text-gray-600 mb-8">
                Частная школа · Learn. Grow. Achieve more!
              </p>

              {/* Преимущества */}
              <div className="flex flex-wrap justify-center gap-4 mb-8">
                <div className="bg-slate-100 text-slate-700 px-4 py-2 rounded-full text-sm font-medium">
                  ✓ Опытные педагоги
                </div>
                <div className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium">
                  ✓ Современные методики
                </div>
                <div className="bg-slate-100 text-slate-700 px-4 py-2 rounded-full text-sm font-medium">
                  ✓ Индивидуальный подход
                </div>
              </div>

              {/* Кнопка с анимацией */}
              <motion.div
                className="inline-flex items-center gap-3 bg-gradient-to-r from-slate-600 to-blue-600 text-white px-10 py-5 rounded-2xl text-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span>Войти на сайт</span>
                <motion.span animate={{ x: [0, 5, 0] }} transition={{ duration: 1.5, repeat: Infinity }}><ArrowRight className="h-6 w-6" /></motion.span>
              </motion.div>

              {/* Подсказка */}
              <p className="mt-6 text-sm text-gray-500">
                Откроется ваш личный кабинет: предметы, расписание, оценки и новости школы
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* Декоративные элементы */}
        <motion.div
          animate={{
            y: [0, -10, 0],
            rotate: [0, 10, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
          className="absolute top-8 right-8"
        >
          <GraduationCap className="h-12 w-12 text-amber-400" />
        </motion.div>
        <motion.div
          animate={{
            y: [0, 10, 0],
            rotate: [0, -10, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
          }}
          className="absolute top-24 left-8"
        >
          <GraduationCap className="h-10 w-10 text-sky-400" />
        </motion.div>
      </motion.div>
      </div>
    </div>
  )
}
