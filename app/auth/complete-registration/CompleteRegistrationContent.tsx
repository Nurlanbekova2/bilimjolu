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
          console.log('[CompleteRegistration] Starting registration for role:', role)
          console.log('[CompleteRegistration] User email:', session.user.email)
          
          const lang = document.cookie.match(/(?:^|; )lang=(ru|kg|en)/)?.[1] ?? 'ru'

          // Guest is a public information view, so it does not need a privileged
          // database role. Preserve the user's explicit selection in the URL.
          if (role === 'guest') {
            localStorage.removeItem('pendingRole')
            localStorage.removeItem('pending_role')
            router.replace(`/${lang}/dashboard?role=guest`)
            return
          }

          if (role !== 'student' && role !== 'teacher') {
            router.replace('/welcome')
            return
          }
          
          // Send role assignment to backend
          const response = await fetch('/api/auth/assign-role', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role }),
          })

          const data = await response.json()
          console.log('[CompleteRegistration] API response:', data)

          if (response.ok) {
            // Clear pending role
            localStorage.removeItem('pendingRole')
            localStorage.removeItem('pending_role')
            
            console.log('[CompleteRegistration] Role assigned successfully')
            console.log('[CompleteRegistration] About to redirect based on role:', role)
            
            // Force redirect based on the SELECTED role (not existing role)
            if (role === 'teacher') {
              console.log('[CompleteRegistration] === TEACHER REDIRECT ===')
              console.log('[CompleteRegistration] Redirecting to: /ru/dashboard/teacher')
              // Use replace to prevent back button issues
              window.location.replace(`/${lang}/dashboard/teacher`)
              return
            } else if (role === 'student') {
              console.log('[CompleteRegistration] === STUDENT REDIRECT ===')
              console.log('[CompleteRegistration] Redirecting to: /ru/dashboard')
              window.location.replace(`/${lang}/dashboard?role=student`)
              return
            } else {
              console.log('[CompleteRegistration] === UNKNOWN ROLE ===')
              router.push('/welcome')
            }
          } else {
            console.error('[CompleteRegistration] Failed to assign role:', data)
            router.push('/welcome')
          }
        } catch (error) {
          console.error('[CompleteRegistration] Registration completion error:', error)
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
