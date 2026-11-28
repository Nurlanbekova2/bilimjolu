'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'

const subjects = [
  {
    id: 'physics',
    name: 'Физика',
    subtitle: 'Законы вселенной',
    icon: '⚛️',
    color: 'from-purple-600 to-purple-800',
    bgColor: 'bg-gradient-to-br from-purple-600 to-purple-800',
    grades: 'Уч. 1-4',
    questions: '10 вопросов'
  },
  {
    id: 'chemistry',
    name: 'Химия',
    subtitle: 'Молекулы и реакции',
    icon: '🧪',
    color: 'from-teal-600 to-teal-800',
    bgColor: 'bg-gradient-to-br from-teal-600 to-teal-800',
    grades: 'Уч. 1-4',
    questions: '10 вопросов'
  },
  {
    id: 'math',
    name: 'Математика',
    subtitle: 'Числа и логика',
    icon: '🔢',
    color: 'from-indigo-600 to-purple-700',
    bgColor: 'bg-gradient-to-br from-indigo-600 to-purple-700',
    grades: 'Уч. 1-4',
    questions: '10 вопросов'
  },
  {
    id: 'biology',
    name: 'Биология',
    subtitle: 'Живая природа',
    icon: '🌱',
    color: 'from-green-700 to-green-900',
    bgColor: 'bg-gradient-to-br from-green-700 to-green-900',
    grades: 'Уч. 1-4',
    questions: '10 вопросов'
  },
  {
    id: 'informatics',
    name: 'Информатика',
    subtitle: 'Код и технологии',
    icon: '💻',
    color: 'from-blue-700 to-blue-900',
    bgColor: 'bg-gradient-to-br from-blue-700 to-blue-900',
    grades: 'Уч. 1-4',
    questions: '10 вопросов'
  },
  {
    id: 'history',
    name: 'История',
    subtitle: 'Путешествие в прошлое',
    icon: '🏛️',
    color: 'from-amber-700 to-amber-900',
    bgColor: 'bg-gradient-to-br from-amber-700 to-amber-900',
    grades: 'Уч. 1-4',
    questions: '10 вопросов'
  },
  {
    id: 'algebra',
    name: 'Алгебра',
    subtitle: 'Уравнения и функции',
    icon: 'Σ',
    color: 'from-purple-700 to-indigo-800',
    bgColor: 'bg-gradient-to-br from-purple-700 to-indigo-800',
    grades: 'Уч. 1-4',
    questions: '10 вопросов'
  },
  {
    id: 'english',
    name: 'Английский язык',
    subtitle: 'Язык мира',
    icon: '🌍',
    color: 'from-blue-600 to-cyan-700',
    bgColor: 'bg-gradient-to-br from-blue-600 to-cyan-700',
    grades: 'Уч. 1-4',
    questions: '10 вопросов'
  },
  {
    id: 'kyrgyz',
    name: 'Кыргыз тили',
    subtitle: 'Язык и культура',
    icon: '📖',
    color: 'from-red-700 to-red-900',
    bgColor: 'bg-gradient-to-br from-red-700 to-red-900',
    grades: 'Уч. 1-4',
    questions: '10 вопросов'
  },
  {
    id: 'geometry',
    name: 'Геометрия',
    subtitle: 'Фигуры и теоремы',
    icon: '△',
    color: 'from-cyan-700 to-blue-800',
    bgColor: 'bg-gradient-to-br from-cyan-700 to-blue-800',
    grades: 'Уч. 1-4',
    questions: '10 вопросов'
  },
]

export default function SubjectsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Заголовок */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Выберите предмет
          </h1>
          <p className="text-gray-600">
            Изучайте интересные темы и расширяйте свои знания
          </p>
        </motion.div>

        {/* Сетка предметов */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {subjects.map((subject, index) => (
            <motion.div
              key={subject.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link href={`/subjects/${subject.id}`}>
                <div
                  className={`${subject.bgColor} rounded-2xl p-6 text-white cursor-pointer hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-2xl relative overflow-hidden h-full`}
                >
                  {/* Декоративные круги */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12" />
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/10 rounded-full translate-y-16 -translate-x-16" />

                  {/* Бейдж с классами */}
                  <div className="relative z-10 mb-4">
                    <span className="inline-block bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium">
                      {subject.grades}
                    </span>
                  </div>

                  {/* Иконка */}
                  <div className="relative z-10 text-6xl mb-4">
                    {subject.icon}
                  </div>

                  {/* Название */}
                  <div className="relative z-10">
                    <h3 className="text-xl font-bold mb-1">
                      {subject.name}
                    </h3>
                    <p className="text-white/80 text-sm mb-4">
                      {subject.subtitle}
                    </p>
                  </div>

                  {/* Количество вопросов */}
                  <div className="relative z-10 flex items-center justify-between mt-auto pt-4 border-t border-white/20">
                    <span className="text-sm text-white/70">
                      {subject.questions}
                    </span>
                    <svg 
                      className="w-5 h-5 text-white" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M9 5l7 7-7 7" 
                      />
                    </svg>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Кнопка назад */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <Link
            href="/ru"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white rounded-xl text-gray-700 hover:bg-gray-50 transition-colors shadow-md"
          >
            <svg 
              className="w-5 h-5" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M15 19l-7-7 7-7" 
              />
            </svg>
            <span>Назад на главную</span>
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
