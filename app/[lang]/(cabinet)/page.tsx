'use client'

import { HomeView, useCabinet } from './cabinet'

export default function HomePage() {
  const { lang, th, xp } = useCabinet()
  return <div className="p-5"><HomeView lang={lang} th={th} xp={xp} /></div>
}
