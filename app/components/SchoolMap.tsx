'use client'

import React, { useState } from 'react'
import {
  MapPin, Navigation, ExternalLink, Phone,
  Clock, MessageCircle, ChevronRight,
} from 'lucide-react'
import type { Locale } from '@/app/i18n/config'

const SCHOOL = {
  twoGisUrl: 'https://go.2gis.com/Ehl1m',
  twoGisDirections: 'https://2gis.kg/bishkek/directions/points/%7C74.692829%2C42.853799%3B70000001075455480/pedestrian',
  phoneFull: 'tel:+996700677655',
  instagram: 'https://www.instagram.com/bilim__jolu/',
  whatsapp:  'https://wa.me/996700677655',
  lat: 42.853799,
  lng: 74.692829,
  orgId: '70000001075455480',
}

/** Official 2GIS "firms on map" widget: interactive map with the school's card */
const TWO_GIS_EMBED =
  'https://widgets.2gis.com/widget?type=firmsonmap&options=' +
  encodeURIComponent(JSON.stringify({
    pos: { lat: SCHOOL.lat, lon: SCHOOL.lng, zoom: 16 },
    opt: { city: 'bishkek' },
    org: SCHOOL.orgId,
  }))

const COPY: Record<Locale, {
  badge: string; title: string; subtitle: string
  address: string; walk: string; hours: string
  phoneLabel: string; directions: string; openMap: string
  branch: string
}> = {
  ru: {
    badge:    'Как нас найти',
    title:    'Мы на карте Бишкека',
    subtitle: 'Приходите к нам — мы ждём вас!',
    address:  'ул. Ауэзова, 23, Бишкек',
    walk:     '3 мин · 300 м от остановки',
    hours:    '08:00 – 18:00',
    phoneLabel: 'Телефон',
    directions: 'Построить маршрут',
    openMap:    'Открыть на карте',
    branch:     'Bilimjolu',
  },
  kg: {
    badge:    'Бизди кантип табуу',
    title:    'Биз Бишкек картасында',
    subtitle: 'Бизге келиңиз — биз күтөбүз!',
    address:  'Ауэзов көч., 23, Бишкек',
    walk:     '3 мүнөт · 300 м аялдамадан',
    hours:    '08:00 – 18:00',
    phoneLabel: 'Телефон',
    directions: 'Маршрут түзүү',
    openMap:    'Картада ачуу',
    branch:     'Bilimjolu',
  },
  en: {
    badge:    'Find us',
    title:    'We are on the Bishkek map',
    subtitle: 'Come visit us — we are waiting!',
    address:  '23 Auezov St, Bishkek',
    walk:     '3 min · 300 m from bus stop',
    hours:    '08:00 – 18:00',
    phoneLabel: 'Phone',
    directions: 'Get directions',
    openMap:    'Open on map',
    branch:     'Bilimjolu',
  },
}

/* ── Main component ──────────────────────────────────────────────── */
export default function SchoolMap({ locale }: { locale: Locale }) {
  const t = COPY[locale]
  const [hovered, setHovered] = useState<string | null>(null)

  const infoItems = [
    { icon: MapPin,  label: t.address, sub: 'Ауэзова / Анкара',    color: '#6366f1' },
    { icon: Navigation, label: t.walk, sub: null,                      color: '#10b981' },
    { icon: Clock,   label: t.hours,   sub: null,                      color: '#f59e0b' },
    { icon: Phone,   label: '+996 700 677 655', sub: t.phoneLabel,     color: '#06b6d4',
      href: SCHOOL.phoneFull },
  ]

  return (
    <section id="contact" className="py-20 px-5"
      style={{ background: 'linear-gradient(to bottom, transparent, rgba(51,65,85,0.03), transparent)' }}>
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold mb-5"
            style={{ background:'rgba(51,65,85,0.12)', color:'var(--bj-ink-2, #475569)',
              border:'1px solid rgba(51,65,85,0.25)',
              boxShadow:'0 0 20px rgba(51,65,85,0.1)' }}>
            <MapPin className="w-3.5 h-3.5"/>
            {t.badge}
          </div>
          <h2 className="text-3xl sm:text-4xl font-black mb-2"
            style={{ background:'linear-gradient(135deg,var(--bj-ink, #334155),var(--bj-ink-2, #475569),#ec4899)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            {t.title}
          </h2>
          <p className="text-sm" style={{ color:'var(--bj-muted, #64748b)' }}>{t.subtitle}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 items-stretch">

          {/* ── Left: live 2GIS map ── */}
          <div className="flex flex-col gap-3">
            <div className="relative flex-1 min-h-[420px] rounded-3xl overflow-hidden"
              style={{ border:'1px solid rgba(51,65,85,0.15)', boxShadow:'0 8px 32px rgba(51,65,85,0.15)' }}>
              <iframe
                src={TWO_GIS_EMBED}
                title={t.title}
                className="absolute inset-0 w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a href={SCHOOL.twoGisUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-all hover:scale-[1.02]"
              style={{ background:'var(--bj-surface-2, rgba(51,65,85,0.08))', color:'var(--bj-ink, #334155)', border:'1px solid var(--bj-line, rgba(51,65,85,0.2))' }}>
              <MapPin className="w-4 h-4"/>
              {t.openMap} — 2GIS
              <ExternalLink className="w-3.5 h-3.5 opacity-70"/>
            </a>
          </div>

          {/* ── Right: info cards ── */}
          <div className="flex flex-col gap-3">

            {/* School badge */}
            <div className="flex items-center gap-4 p-5 rounded-3xl"
              style={{ background:'linear-gradient(135deg,#334155,#475569)',
                boxShadow:'0 8px 32px rgba(51,65,85,0.3)' }}>
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0 text-2xl">
                🏫
              </div>
              <div>
                <div className="text-white/70 text-xs font-bold mb-0.5">
                  {locale === 'ru' ? 'Частная школа' : locale === 'kg' ? 'Жеке мектеп' : 'Private school'}
                </div>
                <div className="text-white text-lg font-black">Bilimjolu</div>
              </div>
              <div className="ml-auto">
                <div className="w-2 h-2 rounded-full bg-green-400"
                  style={{ boxShadow:'0 0 8px #4ade80', animation:'blink 1.2s ease-in-out infinite alternate' }}/>
              </div>
            </div>

            {/* Info rows */}
            {infoItems.map(({ icon: Icon, label, sub, color, href }, i) => {
              const inner = (
                <div
                  className="flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 cursor-default"
                  style={{
                    background: hovered === `item${i}` ? `${color}12` : 'white',
                    border: `1px solid ${hovered === `item${i}` ? color + '33' : 'rgba(51,65,85,0.08)'}`,
                    transform: hovered === `item${i}` ? 'translateX(4px)' : 'none',
                  }}
                  onMouseEnter={() => setHovered(`item${i}`)}
                  onMouseLeave={() => setHovered(null)}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${color}18` }}>
                    <Icon className="w-4.5 h-4.5" style={{ color }}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    {sub && <div className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color:'#94a3b8' }}>{sub}</div>}
                    <div className="text-sm font-bold leading-snug" style={{ color:'#1e1b4b' }}>{label}</div>
                  </div>
                  {href && <ChevronRight className="w-4 h-4 flex-shrink-0" style={{ color:'#cbd5e1' }}/>}
                </div>
              )
              return href
                ? <a key={i} href={href}>{inner}</a>
                : <div key={i}>{inner}</div>
            })}

            {/* Social + route buttons */}
            <div className="grid grid-cols-2 gap-3 mt-1">
              <a href={SCHOOL.instagram} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm text-white transition-all hover:scale-105 hover:-translate-y-0.5"
                style={{ background:'linear-gradient(135deg,#f43f5e,#ec4899)',
                  boxShadow:'0 4px 16px rgba(244,63,94,0.3)' }}>
                <InstagramIcon className="w-4 h-4"/>
                Instagram
              </a>
              <a href={SCHOOL.whatsapp} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm text-white transition-all hover:scale-105 hover:-translate-y-0.5"
                style={{ background:'linear-gradient(135deg,#22c55e,#16a34a)',
                  boxShadow:'0 4px 16px rgba(34,197,94,0.3)' }}>
                <MessageCircle className="w-4 h-4"/>
                WhatsApp
              </a>
            </div>

            <a href={SCHOOL.twoGisDirections} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-sm text-white transition-all hover:scale-[1.02] hover:-translate-y-0.5"
              style={{ background:'linear-gradient(135deg,#334155,#475569)',
                boxShadow:'0 6px 24px rgba(51,65,85,0.35)' }}>
              <Navigation className="w-4 h-4"/>
              {t.directions}
            </a>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blink {
          from { opacity: 0.4; }
          to   { opacity: 1; }
        }
      `}</style>
    </section>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
    </svg>
  )
}
