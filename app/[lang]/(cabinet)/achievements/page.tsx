'use client'

import { AchievementsView, useCabinet } from '../cabinet'

export default function AchievementsPage() {
  const { lang, th } = useCabinet()
  return <div className="p-5"><AchievementsView lang={lang} th={th} /></div>
}
