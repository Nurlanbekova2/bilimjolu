"use client"

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Subject {
  id: string
  code: string
  name: {
    ru: string
    en: string
    ky: string
  }
  description: string | null
  icon?: string
  color?: string
}

const defaultSubjects: Subject[] = [
  {
    id: '1',
    code: 'MATH',
    name: { ru: 'Математика', en: 'Mathematics', ky: 'Математика' },
    description: 'Изучайте алгебру, геометрию и основы математического анализа',
    icon: '📐',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    id: '2',
    code: 'PHYS',
    name: { ru: 'Физика', en: 'Physics', ky: 'Физика' },
    description: 'Познайте законы природы и основы механики, электричества',
    icon: '⚡',
    color: 'from-purple-500 to-pink-500'
  },
  {
    id: '3',
    code: 'CHEM',
    name: { ru: 'Химия', en: 'Chemistry', ky: 'Химия' },
    description: 'Исследуйте мир веществ и их превращений',
    icon: '🧪',
    color: 'from-green-500 to-emerald-500'
  },
  {
    id: '4',
    code: 'BIO',
    name: { ru: 'Биология', en: 'Biology', ky: 'Биология' },
    description: 'Узнайте о живой природе, клетках и организмах',
    icon: '🌱',
    color: 'from-lime-500 to-green-500'
  },
  {
    id: '5',
    code: 'LIT',
    name: { ru: 'Литература', en: 'Literature', ky: 'Адабият' },
    description: 'Погрузитесь в мир классической и современной литературы',
    icon: '📚',
    color: 'from-orange-500 to-red-500'
  },
  {
    id: '6',
    code: 'HIST',
    name: { ru: 'История', en: 'History', ky: 'Тарых' },
    description: 'Изучайте историю Кыргызстана и мировую историю',
    icon: '🏛️',
    color: 'from-amber-500 to-orange-500'
  },
  {
    id: '7',
    code: 'ENG',
    name: { ru: 'Английский язык', en: 'English Language', ky: 'Англис тили' },
    description: 'Совершенствуйте знания английского языка',
    icon: '🌍',
    color: 'from-indigo-500 to-blue-500'
  },
  {
    id: '8',
    code: 'CS',
    name: { ru: 'Информатика', en: 'Computer Science', ky: 'Информатика' },
    description: 'Программирование, алгоритмы и цифровые технологии',
    icon: '💻',
    color: 'from-slate-500 to-gray-600'
  },
]

export default function SubjectsCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const [subjects, setSubjects] = useState<Subject[]>(defaultSubjects)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Загрузка предметов из API
    const fetchSubjects = async () => {
      try {
        const response = await fetch('/api/subjects')
        if (response.ok) {
          const data = await response.json()
          if (data.subjects && data.subjects.length > 0) {
            // Добавляем иконки и цвета к загруженным предметам
            const enrichedSubjects = data.subjects.map((subject: Subject, index: number) => ({
              ...subject,
              icon: defaultSubjects[index % defaultSubjects.length]?.icon || '📖',
              color: defaultSubjects[index % defaultSubjects.length]?.color || 'from-blue-500 to-purple-500'
            }))
            setSubjects(enrichedSubjects)
          }
        }
      } catch (error) {
        console.error('Ошибка загрузки предметов:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchSubjects()
  }, [])

  // Автоматическое переключение слайдов
  const count = subjects.length

  useEffect(() => {
    if (count === 0) return
    const timer = setInterval(() => {
      setDirection(1)
      setCurrentIndex((prev) => (prev + 1) % count)
    }, 5000)

    return () => clearInterval(timer)
  }, [currentIndex, count])

  const nextSlide = () => {
    if (count === 0) return
    setDirection(1)
    setCurrentIndex((prev) => (prev + 1) % count)
  }

  const prevSlide = () => {
    if (count === 0) return
    setDirection(-1)
    setCurrentIndex((prev) => (prev - 1 + count) % count)
  }

  const goToSlide = (index: number) => {
    setDirection(index > currentIndex ? 1 : -1)
    setCurrentIndex(index)
  }

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0
    })
  }

  if (isLoading) {
    return (
      <div className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-64 mx-auto mb-12"></div>
            <div className="h-64 bg-gray-200 rounded-3xl"></div>
          </div>
        </div>
      </div>
    )
  }

  const visibleSubjects = [
    subjects[(currentIndex - 1 + subjects.length) % subjects.length],
    subjects[currentIndex],
    subjects[(currentIndex + 1) % subjects.length]
  ]

  return (
    <section className="py-16 px-6 bg-gradient-to-b from-white to-slate-50/30">
      <div className="max-w-7xl mx-auto">
        {/* Заголовок */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-500 bg-clip-text text-transparent">
            Интересные уроки
          </h2>
          <p className="text-lg text-gray-600">
            Откройте для себя увлекательный мир знаний
          </p>
        </motion.div>

        {/* Карусель */}
        <div className="relative">
          {/* Главная карточка */}
          <div className="relative h-[400px] md:h-[500px] overflow-hidden">
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={currentIndex}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: "spring", stiffness: 300, damping: 30 },
                  opacity: { duration: 0.2 }
                }}
                className="absolute inset-0 flex items-center justify-center px-4"
              >
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className={`w-full max-w-4xl bg-gradient-to-br ${subjects[currentIndex].color} rounded-3xl shadow-2xl overflow-hidden`}
                >
                  <div className="relative p-8 md:p-12 text-white">
                    {/* Декоративные элементы */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-24 -translate-x-24" />
                    
                    {/* Контент */}
                    <div className="relative z-10">
                      {/* Иконка */}
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", delay: 0.2 }}
                        className="text-8xl md:text-9xl mb-6 inline-block"
                      >
                        {subjects[currentIndex].icon}
                      </motion.div>

                      {/* Код предмета */}
                      <div className="inline-block bg-white/20 backdrop-blur-md px-4 py-2 rounded-full mb-4">
                        <span className="text-sm font-semibold tracking-wider">
                          {subjects[currentIndex].code}
                        </span>
                      </div>

                      {/* Название */}
                      <h3 className="text-4xl md:text-6xl font-bold mb-4">
                        {subjects[currentIndex].name.ru}
                      </h3>

                      {/* Описание */}
                      <p className="text-xl md:text-2xl text-white/90 mb-6 max-w-2xl">
                        {subjects[currentIndex].description || 'Увлекательные уроки и практические занятия'}
                      </p>

                      {/* Дополнительная информация */}
                      <div className="flex flex-wrap gap-3">
                        <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-sm">
                          📖 Теория
                        </div>
                        <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-sm">
                          ✏️ Практика
                        </div>
                        <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-sm">
                          🎯 Тесты
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Кнопки навигации */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110 z-10"
            aria-label="Предыдущий слайд"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110 z-10"
            aria-label="Следующий слайд"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Индикаторы */}
          <div className="flex justify-center gap-2 mt-8">
            {subjects.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`transition-all duration-300 rounded-full ${
                  index === currentIndex
                    ? 'w-12 bg-slate-700'
                    : 'w-3 bg-gray-300 hover:bg-gray-400'
                } h-3`}
                aria-label={`Перейти к слайду ${index + 1}`}
              />
            ))}
          </div>

          {/* Превью соседних слайдов (только на больших экранах) */}
          <div className="hidden lg:flex justify-between items-center mt-8 gap-4 px-12">
            {[0, 2].map((offset) => {
              const subject = visibleSubjects[offset]
              return (
                <motion.div
                  key={subject.id}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => goToSlide(offset === 0 ? (currentIndex - 1 + subjects.length) % subjects.length : (currentIndex + 1) % subjects.length)}
                  className="cursor-pointer opacity-50 hover:opacity-75 transition-opacity"
                >
                  <div className={`w-48 h-32 bg-gradient-to-br ${subject.color} rounded-2xl p-4 flex flex-col items-center justify-center text-white shadow-lg`}>
                    <div className="text-4xl mb-2">{subject.icon}</div>
                    <div className="text-sm font-semibold text-center">{subject.name.ru}</div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
