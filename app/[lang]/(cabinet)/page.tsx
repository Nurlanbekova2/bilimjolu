'use client'

import RoleCards from '@/app/components/RoleCards'
import { HomeView, useCabinet } from './cabinet'

export default function HomePage() {
  const { lang, th, xp, availableRoles } = useCabinet()
  return (
    <div className="p-5">
      <HomeView lang={lang} th={th} xp={xp}>
        <div style={{ color: th.text }}><RoleCards currentRole="student" availableRoles={availableRoles} lang={lang} brand /></div>
      </HomeView>
    </div>
  )
}
