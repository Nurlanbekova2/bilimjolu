"use client"

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function CompleteRegistrationContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const role = searchParams.get('role')

  useEffect(() => {
    const completeRegistration = async () => {
      if (status === 'loading') return

      if (status === 'unauthenticated') {
        router.push('/auth/register')
        return
      }

      if (session?.user && role) {
        try {
          // Send role assignment to backend
          const response = await fetch('/api/auth/assign-role', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role }),
          })

          if (response.ok) {
            // Clear pending role
            localStorage.removeItem('pendingRole')
            
            // Redirect based on role
            if (role === 'teacher') {
              // Учитель → кабинет учителя
              router.push('/ru/dashboard/teacher')
            } else if (role === 'student') {
              router.push('/ru')
            } else if (role === 'guest') {
              router.push('/ru')
            } else {
              router.push('/welcome')
            }
          } else {
            console.error('Failed to assign role')
            router.push('/welcome')
          }
        } catch (error) {
          console.error('Registration completion error:', error)
          router.push('/welcome')
        }
      }
    }

    completeRegistration()
  }, [session, status, role, router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-pink-800 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-6">✨</div>
        <h1 className="text-3xl font-bold text-white mb-4">
          Завершаем регистрацию...
        </h1>
        <div className="flex justify-center gap-2">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="w-3 h-3 bg-white rounded-full animate-pulse"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
