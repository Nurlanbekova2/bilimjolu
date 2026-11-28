'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  MapPin, Navigation, ExternalLink, Phone,
  Clock, MessageCircle, ChevronRight,
} from 'lucide-react'
import type { Locale } from '@/app/i18n/config'

const SCHOOL = {
  twoGisUrl: 'https://go.2gis.com/Ehl1m',
  twoGisDirections: 'https://2gis.kg/bishkek/directions/points/%7C74.6022%2C42.8262%3B70000001075455480/pedestrian',
  phoneFull: 'tel:+996700677655',
  instagram: 'https://www.instagram.com/bilim__jolu/',
  whatsapp:  'https://wa.me/996700677655',
  lat: 42.8262,
  lng: 74.6022,
}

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
    address:  'ул. Аузова / Анкара, Бишкек',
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
    address:  'Аузов / Анкара к., Бишкек',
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
    address:  'Auzova / Ankara St, Bishkek',
    walk:     '3 min · 300 m from bus stop',
    hours:    '08:00 – 18:00',
    phoneLabel: 'Phone',
    directions: 'Get directions',
    openMap:    'Open on map',
    branch:     'Bilimjolu',
  },
}

/* ── Animated map illustration ───────────────────────────────────── */
function MapIllustration() {
  const [pulse, setPulse] = useState(false)
  const [dotPos, setDotPos] = useState({ x: 50, y: 50 })

  useEffect(() => {
    const id = setInterval(() => setPulse(p => !p), 1800)
    // random floating dots on roads
    const id2 = setInterval(() => {
      setDotPos({ x: 42 + Math.random() * 16, y: 44 + Math.random() * 12 })
    }, 2400)
    return () => { clearInterval(id); clearInterval(id2) }
  }, [])

  return (
    <div className="relative w-full h-full min-h-[340px] overflow-hidden rounded-3xl select-none"
      style={{ background: 'linear-gradient(145deg,#1a1040 0%,#231558 50%,#1a1040 100%)' }}>

      {/* Grid lines — улицы */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 340" fill="none" preserveAspectRatio="xMidYMid slice">
        {/* Горизонтальные улицы */}
        {[60,110,160,210,260,300].map((y,i) => (
          <line key={`h${i}`} x1="0" y1={y} x2="400" y2={y}
            stroke={i===3 ? '#6366f1' : '#ffffff'} strokeWidth={i===3 ? 2.5 : 0.6}
            strokeOpacity={i===3 ? 0.5 : 0.08}/>
        ))}
        {/* Вертикальные улицы */}
        {[60,120,180,240,300,360].map((x,i) => (
          <line key={`v${i}`} x1={x} y1="0" x2={x} y2="340"
            stroke={i===2 ? '#6366f1' : '#ffffff'} strokeWidth={i===2 ? 2.5 : 0.6}
            strokeOpacity={i===2 ? 0.5 : 0.08}/>
        ))}

        {/* Блоки зданий */}
        {[
          [65,65,50,40],[125,65,50,40],[185,65,50,40],[245,65,50,40],[305,65,50,40],
          [65,115,50,40],[125,115,50,40],[245,115,50,40],[305,115,50,40],
          [65,165,50,40],[305,165,50,40],
          [65,215,50,40],[125,215,50,40],[245,215,50,40],[305,215,50,40],
          [65,265,50,30],[125,265,50,30],[245,265,50,30],[305,265,50,30],
        ].map(([x,y,w,h],i) => (
          <rect key={`b${i}`} x={x} y={y} width={w} height={h} rx="4"
            fill="#ffffff" fillOpacity="0.04" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="0.5"/>
        ))}

        {/* Метки улиц */}
        <text x="186" y="156" fill="#6366f1" fillOpacity="0.7" fontSize="8" fontWeight="bold"
          transform="rotate(-90,186,156)">Аузова</text>
        <text x="8" y="208" fill="#6366f1" fillOpacity="0.7" fontSize="8" fontWeight="bold">Анкара</text>

        {/* Движущийся автомобиль по горизонтальной улице */}
        <circle cx={`${dotPos.x}%`} cy="52%" r="3" fill="#f59e0b" fillOpacity="0.9">
          <animate attributeName="cx" from="5%" to="95%" dur="6s" repeatCount="indefinite"/>
        </circle>
        {/* Движущийся автомобиль по вертикальной */}
        <circle cx="45%" r="2.5" fill="#10b981" fillOpacity="0.8">
          <animate attributeName="cy" from="2%" to="98%" dur="8s" repeatCount="indefinite"/>
        </circle>
      </svg>

      {/* Пульсирующий маркер школы */}
      <div className="absolute z-20" style={{ left: '44%', top: '58%', transform: 'translate(-50%,-50%)' }}>
        {/* Волны */}
        <div className="absolute inset-0 rounded-full"
          style={{
            width: 64, height: 64, left: -24, top: -24,
            background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)',
            animation: 'pingBig 2s ease-out infinite',
          }}/>
        <div className="absolute rounded-full"
          style={{
            width: 44, height: 44, left: -14, top: -14,
            background: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)',
            animation: 'pingBig 2s ease-out 0.5s infinite',
          }}/>

        {/* Маркер */}
        <div className="relative flex flex-col items-center"
          style={{ animation: 'floatPin 2.5s ease-in-out infinite' }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-2xl"
            style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)',
              boxShadow: '0 0 20px rgba(99,102,241,0.6), 0 4px 12px rgba(0,0,0,0.4)' }}>
            <MapPin className="w-5 h-5 text-white"/>
          </div>
          {/* Тень маркера */}
          <div className="w-4 h-1.5 rounded-full mt-0.5"
            style={{ background: 'rgba(0,0,0,0.3)', filter: 'blur(2px)' }}/>
        </div>

        {/* Подпись */}
        <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-black text-white shadow-xl"
          style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)',
            boxShadow: '0 4px 16px rgba(79,70,229,0.5)' }}>
          🏫 Bilimjolu
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
            style={{ borderLeft:'5px solid transparent', borderRight:'5px solid transparent',
              borderTop:'5px solid #7c3aed' }}/>
        </div>
      </div>

      {/* Декоративные светящиеся точки — другие места на карте */}
      {[
        { left:'20%', top:'30%', color:'#10b981', size:5 },
        { left:'72%', top:'25%', color:'#f59e0b', size:4 },
        { left:'80%', top:'65%', color:'#ec4899', size:5 },
        { left:'18%', top:'72%', color:'#06b6d4', size:4 },
        { left:'65%', top:'78%', color:'#10b981', size:3 },
      ].map((dot, i) => (
        <div key={i} className="absolute rounded-full"
          style={{
            left: dot.left, top: dot.top,
            width: dot.size, height: dot.size,
            background: dot.color,
            boxShadow: `0 0 6px ${dot.color}`,
            animation: `blink ${1.5 + i * 0.4}s ease-in-out infinite alternate`,
          }}/>
      ))}

      {/* Компас */}
      <div className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center"
        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <svg viewBox="0 0 24 24" className="w-5 h-5">
          <polygon points="12,3 14,10 12,9 10,10" fill="#ef4444" opacity="0.9"/>
          <polygon points="12,21 14,14 12,15 10,14" fill="#ffffff" opacity="0.5"/>
        </svg>
      </div>

      {/* Масштаб */}
      <div className="absolute bottom-4 left-4 flex items-center gap-1">
        <div className="h-0.5 w-10 rounded" style={{ background:'rgba(255,255,255,0.3)'}}/>
        <span className="text-[9px] font-bold" style={{ color:'rgba(255,255,255,0.4)' }}>200м</span>
      </div>

      <style>{`
        @keyframes pingBig {
          0% { transform: scale(0.8); opacity: 0.8; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        @keyframes floatPin {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @keyframes blink {
          from { opacity: 0.3; transform: scale(0.8); }
          to   { opacity: 1;   transform: scale(1.3); }
        }
      `}</style>
    </div>
  )
}

/* ── Main component ──────────────────────────────────────────────── */
export default function SchoolMap({ locale }: { locale: Locale }) {
  const t = COPY[locale]
  const [hovered, setHovered] = useState<string | null>(null)

  const infoItems = [
    { icon: MapPin,  label: t.address, sub: 'ул. Аузова / Анкара',    color: '#6366f1' },
    { icon: Navigation, label: t.walk, sub: null,                      color: '#10b981' },
    { icon: Clock,   label: t.hours,   sub: null,                      color: '#f59e0b' },
    { icon: Phone,   label: '+996 700 677 655', sub: t.phoneLabel,     color: '#06b6d4',
      href: SCHOOL.phoneFull },
  ]

  return (
    <section id="contact" className="py-20 px-5"
      style={{ background: 'linear-gradient(to bottom, transparent, rgba(79,70,229,0.03), transparent)' }}>
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold mb-5"
            style={{ background:'rgba(79,70,229,0.12)', color:'#7c3aed',
              border:'1px solid rgba(79,70,229,0.25)',
              boxShadow:'0 0 20px rgba(79,70,229,0.1)' }}>
            <MapPin className="w-3.5 h-3.5"/>
            {t.badge}
          </div>
          <h2 className="text-4xl font-black mb-2"
            style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed,#ec4899)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            {t.title}
          </h2>
          <p className="text-sm" style={{ color:'#64748b' }}>{t.subtitle}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 items-stretch">

          {/* ── Left: animated map visual ── */}
          <div className="relative group">
            <MapIllustration/>

            {/* Кнопка открыть карту поверх иллюстрации */}
            <div className="absolute inset-0 flex items-end justify-center pb-6 pointer-events-none">
              <a href={SCHOOL.twoGisUrl} target="_blank" rel="noopener noreferrer"
                className="pointer-events-auto flex items-center gap-3 px-7 py-4 rounded-2xl font-black text-white text-sm transition-all duration-200 hover:scale-105 hover:-translate-y-1"
                style={{
                  background: 'linear-gradient(135deg,#4f46e5,#7c3aed)',
                  boxShadow: '0 8px 32px rgba(79,70,229,0.5), 0 0 0 1px rgba(255,255,255,0.1)',
                }}>
                <MapPin className="w-4 h-4"/>
                {t.openMap}
                <ExternalLink className="w-3.5 h-3.5 opacity-70"/>
              </a>
            </div>
          </div>

          {/* ── Right: info cards ── */}
          <div className="flex flex-col gap-3">

            {/* School badge */}
            <div className="flex items-center gap-4 p-5 rounded-3xl"
              style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)',
                boxShadow:'0 8px 32px rgba(79,70,229,0.3)' }}>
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
                    border: `1px solid ${hovered === `item${i}` ? color + '33' : 'rgba(79,70,229,0.08)'}`,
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
              style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)',
                boxShadow:'0 6px 24px rgba(79,70,229,0.35)' }}>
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
