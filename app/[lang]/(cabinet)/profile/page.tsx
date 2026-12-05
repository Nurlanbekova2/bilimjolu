'use client'

import { ProfileView, useCabinet } from '../cabinet'

export default function ProfilePage() {
  const { lang, th, xp } = useCabinet()
  return <div className="p-5"><ProfileView lang={lang} th={th} xp={xp} /></div>
}
