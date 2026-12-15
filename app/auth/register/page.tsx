"use client"

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { BookOpen, GraduationCap, UserRound } from 'lucide-react'

type Role = 'student' | 'teacher' | 'guest'

export default function RegisterPage() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const roles = [
    {
      id: 'student' as Role,
      title: 'Ученик',
      subtitle: 'Студент',
      icon: GraduationCap,
      color: 'from-blue-500 to-cyan-500',
      description: 'Доступ к урокам, заданиям и оценкам',
    },
    {
      id: 'teacher' as Role,
      title: 'Учитель',
      subtitle: 'Преподаватель',
      icon: BookOpen,
      color: 'from-slate-500 to-pink-500',
      description: 'Управление уроками и оценками',
    },
    {
      id: 'guest' as Role,
      title: 'Гость',
      subtitle: 'Посетитель',
      icon: UserRound,
      color: 'from-gray-500 to-slate-500',
      description: 'Просмотр общей информации',
    },
  ]

  const handleGoogleSignIn = async () => {
    if (!selectedRole) {
      alert('Пожалуйста, выберите роль')
      return
    }

    if (selectedRole === 'student') {
      router.push('/register/student')
      return
    }
    if (selectedRole === 'teacher') {
      router.push('/register/teacher')
      return
    }

    setIsLoading(true)
    try {
      // Store selected role in localStorage before redirecting
      localStorage.setItem('pendingRole', selectedRole)
      
      // Redirect to Google sign-in
      await signIn('google', { 
        callbackUrl: `/auth/complete-registration?role=${selectedRole}`,
        redirect: true 
      })
    } catch (error) {
      console.error('Sign in error:', error)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-pink-800 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        {[...Array(30)].map((_, i) => {
          // Generate positions once during render
          const topPos = (i * 37) % 100
          const leftPos = (i * 53) % 100
          const duration = 2 + (i % 3)
          const delay = (i % 2)
          
          return (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full"
              style={{
                top: `${topPos}%`,
                left: `${leftPos}%`,
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
              }}
              transition={{
                duration,
                repeat: Infinity,
                delay,
              }}
            />
          )
        })}
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold text-white mb-4">
            Добро пожаловать в <span className="text-yellow-300">Bilimjolu</span>
          </h1>
          <p className="text-xl text-slate-200">Выберите свою роль для продолжения</p>
        </motion.div>

        {/* Role Cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-8">
          {roles.map((role, index) => (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setSelectedRole(role.id)}
              className={`relative cursor-pointer group ${
                selectedRole === role.id ? 'scale-105' : ''
              } transition-transform duration-300`}
            >
              <div
                className={`relative bg-white/10 backdrop-blur-lg rounded-2xl p-8 border-2 ${
                  selectedRole === role.id
                    ? 'border-yellow-300 shadow-2xl shadow-yellow-500/50'
                    : 'border-white/20 hover:border-white/40'
                } transition-all duration-300`}
              >
                {/* Selected Indicator */}
                {selectedRole === role.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-3 -right-3 bg-yellow-400 rounded-full p-2"
                  >
                    <svg
                      className="w-6 h-6 text-slate-900"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </motion.div>
                )}

                {/* Icon */}
                <div className="mb-4 flex justify-center text-white"><role.icon className="h-12 w-12" aria-hidden="true" /></div>

                {/* Title */}
                <h3 className="text-2xl font-bold text-white text-center mb-2">
                  {role.title}
                </h3>
                <p className="text-slate-200 text-center mb-4">{role.subtitle}</p>

                {/* Description */}
                <p className="text-sm text-slate-100 text-center">{role.description}</p>

                {/* Gradient Overlay */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${role.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300`}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Google Sign In Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <button
            onClick={handleGoogleSignIn}
            disabled={!selectedRole || isLoading}
            className={`inline-flex items-center gap-3 px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-300 ${
              selectedRole && !isLoading
                ? 'bg-white text-gray-800 hover:bg-gray-100 hover:scale-105 shadow-2xl'
                : 'bg-gray-500 text-gray-300 cursor-not-allowed opacity-50'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-6 h-6 border-2 border-gray-400 border-t-gray-800 rounded-full animate-spin" />
                <span>Загрузка...</span>
              </>
            ) : (
              <>
                <svg className="w-6 h-6" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Войти через Google</span>
              </>
            )}
          </button>

          {!selectedRole && (
            <p className="mt-4 text-slate-200 text-sm">
              Выберите роль, чтобы продолжить
            </p>
          )}
        </motion.div>

        {/* Back Link */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center mt-8"
        >
          <button
            onClick={() => router.push('/register')}
            className="text-slate-200 hover:text-white transition-colors"
          >
            ← Вернуться назад
          </button>
        </motion.div>
      </div>
    </div>
  )
}
