"use client"

import { Suspense } from 'react'
import CompleteRegistrationContent from './CompleteRegistrationContent'

export default function CompleteRegistrationPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <CompleteRegistrationContent />
    </Suspense>
  )
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-6">✨</div>
        <h1 className="text-3xl font-bold text-white mb-4">
          Загрузка...
        </h1>
      </div>
    </div>
  )
}

