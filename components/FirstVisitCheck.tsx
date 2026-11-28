"use client"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export function FirstVisitCheck() {
  const router = useRouter()

  useEffect(() => {
    // Check if user has visited before
    const hasVisited = localStorage.getItem('hasVisited')
    
    if (!hasVisited) {
      // First time visitor - redirect to welcome
      router.push('/welcome')
    }
  }, [router])

  return null
}

export function markAsVisited() {
  if (typeof window !== 'undefined') {
    localStorage.setItem('hasVisited', 'true')
  }
}
