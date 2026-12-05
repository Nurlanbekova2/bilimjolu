'use client'

import { useEffect, useState } from 'react'

export interface StudentBadge {
  id: string
  name: unknown          // { ru, kg, en }
  description: unknown   // { ru, kg, en } | null
  icon: string
  color: string
  earned: boolean
  awardedAt: string | null
  note: string | null
}

/** Badges created in the admin panel; `earned` = awarded to the logged-in student. */
export function useStudentBadges() {
  const [badges, setBadges] = useState<StudentBadge[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    fetch('/api/student/badges').then(r => r.json())
      .then(d => { if (!ignore) setBadges(d.badges ?? []) })
      .catch(() => { /* keep empty */ })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [])

  // earned first, then the rest
  const sorted = [...badges].sort((a, b) => Number(b.earned) - Number(a.earned))
  return { badges: sorted, loading }
}
