"use client"

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { CalendarDays, Sparkles, Target, UserRoundCog } from 'lucide-react'

const subjects = [
  { id: 1, name: 'Математика', icon: '🔢', color: 'from-blue-500 to-cyan-500', description: 'Алгебра, геометрия, анализ' },
  { id: 2, name: 'Русский язык', icon: '📚', color: 'from-red-500 to-pink-500', description: 'Грамматика, литература' },
  { id: 3, name: 'Английский', icon: '🌍', color: 'from-green-500 to-emerald-500', description: 'Разговорный и письменный' },
  { id: 4, name: 'Физика', icon: '⚛️', color: 'from-slate-500 to-slate-500', description: 'Механика, оптика, электричество' },
  { id: 5, name: 'Химия', icon: '🧪', color: 'from-yellow-500 to-orange-500', description: 'Органика и неорганика' },
  { id: 6, name: 'Биология', icon: '🌱', color: 'from-green-600 to-lime-500', description: 'Ботаника, зоология, анатомия' },
  { id: 7, name: 'История', icon: '📜', color: 'from-amber-600 to-yellow-600', description: 'Мировая и отечественная' },
  { id: 8, name: 'География', icon: '🗺️', color: 'from-teal-500 to-cyan-600', description: 'Физическая и экономическая' },
]

export default function HomePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)

  useEffect(() => {
    // Check if user has visited before
    const hasVisited = localStorage.getItem('hasVisited')
    
    if (!hasVisited) {
      // First time visitor - redirect to welcome
      router.push('/welcome')
      return
    }

    if (status === 'unauthenticated') {
      router.push('/auth/register')
    }
  }, [status, router])

  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1)
      setCurrentIndex((prev) => (prev + 1) % subjects.length)
    }, 5000)

    return () => clearInterval(timer)
  }, [])

  const nextSlide = () => {
    setDirection(1)
    setCurrentIndex((prev) => (prev + 1) % subjects.length)
  }

  const prevSlide = () => {
    setDirection(-1)
    setCurrentIndex((prev) => (prev - 1 + subjects.length) % subjects.length)
  }

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-pink-50 flex items-center justify-center">
        <div className="text-4xl">⌛</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-4xl">🏫</span>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-600 to-pink-600 bg-clip-text text-transparent">
                Bilimjolu
              </h1>
              <p className="text-xs text-gray-600">Частная школа</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-700">
              👋 {session?.user?.email || 'Гость'}
            </span>
            <button
              onClick={() => router.push('/admin')}
              className="px-4 py-2 bg-gradient-to-r from-slate-600 to-pink-600 text-white rounded-lg hover:scale-105 transition-transform"
            >
              Панель управления
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl break-words sm:text-5xl font-bold mb-4 bg-gradient-to-r from-slate-600 via-pink-600 to-slate-600 bg-clip-text text-transparent">
            Добро пожаловать в Bilimjolu!
          </h2>
          <p className="text-xl text-gray-700 max-w-2xl mx-auto">
            Современная частная школа с инновационными методиками обучения
          </p>
        </motion.section>

        {/* Carousel Section */}
        <section className="mb-16">
          <h3 className="text-3xl font-bold text-center mb-8 text-gray-800">
            🎓 Интересные уроки
          </h3>

          <div className="relative max-w-4xl mx-auto">
            {/* Carousel */}
            <div className="relative h-96 overflow-hidden rounded-3xl">
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={currentIndex}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: 'spring', stiffness: 300, damping: 30 },
                    opacity: { duration: 0.2 },
                  }}
                  className="absolute inset-0"
                >
                  <div
                    className={`h-full bg-gradient-to-br ${subjects[currentIndex].color} rounded-3xl p-12 flex flex-col items-center justify-center text-white shadow-2xl`}
                  >
                    <div className="text-8xl mb-6">{subjects[currentIndex].icon}</div>
                    <h4 className="text-4xl font-bold mb-4">{subjects[currentIndex].name}</h4>
                    <p className="text-xl opacity-90">{subjects[currentIndex].description}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation Buttons */}
            <button
              onClick={prevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-4 rounded-full shadow-lg transition-all hover:scale-110"
            >
              <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-4 rounded-full shadow-lg transition-all hover:scale-110"
            >
              <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Dots */}
            <div className="flex justify-center gap-2 mt-6">
              {subjects.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setDirection(index > currentIndex ? 1 : -1)
                    setCurrentIndex(index)
                  }}
                  className={`h-2 rounded-full transition-all ${
                    index === currentIndex ? 'w-8 bg-slate-600' : 'w-2 bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* School Info Section */}
        <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
          >
            <UserRoundCog aria-hidden="true" className="mb-4 h-10 w-10 text-slate-600" />
            <h4 className="text-lg font-semibold text-gray-800 mb-2">Директор</h4>
            <p className="text-gray-600">Иванов Иван Иванович</p>
            <p className="text-sm text-gray-500 mt-2">Опыт работы: 15 лет</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
          >
            <CalendarDays aria-hidden="true" className="mb-4 h-10 w-10 text-slate-600" />
            <h4 className="text-lg font-semibold text-gray-800 mb-2">Год основания</h4>
            <p className="text-gray-600">2015 год</p>
            <p className="text-sm text-gray-500 mt-2">Более 8 лет качественного образования</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
          >
            <Target aria-hidden="true" className="mb-4 h-10 w-10 text-slate-600" />
            <h4 className="text-lg font-semibold text-gray-800 mb-2">Методика</h4>
            <p className="text-gray-600">Индивидуальный подход</p>
            <p className="text-sm text-gray-500 mt-2">Современные технологии обучения</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
          >
            <Sparkles aria-hidden="true" className="mb-4 h-10 w-10 text-slate-600" />
            <h4 className="text-lg font-semibold text-gray-800 mb-2">Достижения</h4>
            <p className="text-gray-600">150+ выпускников</p>
            <p className="text-sm text-gray-500 mt-2">95% поступление в ВУЗы</p>
          </motion.div>
        </section>

        {/* Additional Info */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-gradient-to-r from-slate-600 to-pink-600 rounded-3xl p-12 text-white text-center"
        >
          <h3 className="text-3xl font-bold mb-4">Почему выбирают нас?</h3>
          <div className="grid md:grid-cols-3 gap-8 mt-8">
            <div>
              <div className="text-5xl mb-3">🎓</div>
              <h4 className="font-semibold mb-2">Квалифицированные учителя</h4>
              <p className="text-slate-100">Педагоги с международными сертификатами</p>
            </div>
            <div>
              <div className="text-5xl mb-3">💻</div>
              <h4 className="font-semibold mb-2">Современное оборудование</h4>
              <p className="text-slate-100">Интерактивные доски и лаборатории</p>
            </div>
            <div>
              <div className="text-5xl mb-3">🌍</div>
              <h4 className="font-semibold mb-2">Международные программы</h4>
              <p className="text-slate-100">Обмен студентами и стажировки</p>
            </div>
          </div>
        </motion.section>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400">© 2024 Bilimjolu. Частная школа в Бишкеке</p>
          <p className="text-gray-500 text-sm mt-2">Learn. Grow. Achieve more!</p>
        </div>
      </footer>
    </div>
  )
}
