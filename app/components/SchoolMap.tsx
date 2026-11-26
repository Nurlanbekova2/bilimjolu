'use client'

import React, { useState } from 'react'
import {
  MapPin, Navigation, ExternalLink, Phone,
  Building2, Clock, Car,
  MessageCircle, ChevronRight,
} from 'lucide-react'
import type { Locale } from '@/app/i18n/config'

/* ── School data (2 филиал — Аузова 23 / Тунгуч 44) ─────────────── */
const SCHOOL = {
  name:   'Bilimjolu',
  floor:  '4',
  twoGisUrl:        'https://go.2gis.com/Ehl1m',
  twoGisDirections: 'https://2gis.kg/bishkek/directions/points/%7C74.60700%2C42.87100%3B70000001075455480/pedestrian',
  phone:   '+996 700‒6...',
  phoneFull: 'tel:+996700600000',
  instagram: 'https://www.instagram.com/bilim__jolu/',
  whatsapp:  'https://wa.me/996700600000',
  /* Google Maps embed — Аузова 23, Бишкек */
  googleMapsEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1200!2d74.6070!3d42.8710!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38903cc59b7de6d5%3A0xb891d4a5ed693e4f!2z0KHQutC-0LvQsCDQkdC40LvQuNC8INC20L7Qu9GDLCDQkNGD0LfQvtCy0LAg0YPQu9C4LiAxMywg0JHQuNGI0LrQtdC6!5e0!3m2!1sru!2skg!4v1700000000000',
}

const COPY: Record<Locale, {
  badge: string
  title: string
  subtitle: string
  address: string
  floor: string
  walk: string
  parking: string
  hours: string
  hoursOpen: string
  phoneLabel: string
  directions: string
  openMap: string
  showMap: string
  mapHint: string
  mapTitle: string
  branch: string
  closed: string
  opensAt: string
}> = {
  ru: {
    badge:    'Как нас найти',
    title:    'Мы на карте Бишкека',
    subtitle: 'Приходите к нам — мы ждём вас!',
    address:  'ул. Аузова, 23 / Тунгуч 44, Октябрь, Бишкек 720048',
    floor:    '4-й этаж',
    walk:     '3 мин · 300 м от остановки',
    parking:  '1 парковочное место',
    hours:    'График работы',
    hoursOpen:'08:00 – 18:00',
    phoneLabel: 'Телефон',
    directions: 'Построить маршрут',
    openMap:    'Открыть в 2ГИС',
    showMap:    'Показать карту',
    mapHint:    'Нажмите для загрузки карты',
    mapTitle:   'Bilimjolu на 2ГИС',
    branch:     '2-й филиал',
    closed:     'Закрыто',
    opensAt:    'Завтра открывается в 08:00',
  },
  kg: {
    badge:    'Бизди кантип табуу',
    title:    'Биз Бишкек картасында',
    subtitle: 'Бизге келиңиз — биз күтөбүз!',
    address:  'Аузов к., 23 / Тунгуч 44, Октябрь, Бишкек 720048',
    floor:    '4-кабат',
    walk:     '3 мүнөт · 300 м аялдамадан',
    parking:  '1 унаа токтотмо',
    hours:    'Иш убактысы',
    hoursOpen:'08:00 – 18:00',
    phoneLabel: 'Телефон',
    directions: 'Маршрут түзүү',
    openMap:    '2GISте ачуу',
    showMap:    'Картаны көрсөтүү',
    mapHint:    'Картаны жүктөө үчүн басыңыз',
    mapTitle:   'Bilimjolu 2GIS картасында',
    branch:     '2-филиал',
    closed:     'Жабык',
    opensAt:    'Эртең 08:00 ачылат',
  },
  en: {
    badge:    'Find us',
    title:    'We are on the Bishkek map',
    subtitle: 'Come visit us — we are waiting!',
    address:  '23 Auzova St / Tunguch 44, October, Bishkek 720048',
    floor:    '4th floor',
    walk:     '3 min · 300 m from bus stop',
    parking:  '1 parking space',
    hours:    'Working hours',
    hoursOpen:'08:00 – 18:00',
    phoneLabel: 'Phone',
    directions: 'Get directions',
    openMap:    'Open in 2GIS',
    showMap:    'Show map',
    mapHint:    'Click to load the map',
    mapTitle:   'Bilimjolu on 2GIS',
    branch:     'Branch 2',
    closed:     'Closed',
    opensAt:    'Opens tomorrow at 08:00',
  },
}

/* ── Component ───────────────────────────────────────────────────── */
export default function SchoolMap({ locale }: { locale: Locale }) {
  const [mapLoaded, setMapLoaded] = useState(false)
  const t = COPY[locale]

  return (
    <section id="contact" className="py-20 px-5">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-4"
            style={{ background:'rgba(79,70,229,0.12)', color:'#7c3aed', border:'1px solid rgba(79,70,229,0.2)' }}>
            <MapPin className="w-3.5 h-3.5"/>
            {t.badge}
          </div>
          <h2 className="text-3xl font-black" style={{ color:'#1e1b4b' }}>{t.title}</h2>
          <p className="text-sm mt-1" style={{ color:'#64748b' }}>{t.subtitle}</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-5">

          {/* ── Left info panel ── */}
          <div className="lg:col-span-2 flex flex-col gap-4">

            {/* Branch tag */}
            <div className="flex items-center gap-3 p-4 rounded-2xl"
              style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)', color:'white' }}>
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5 text-white" strokeWidth={2}/>
              </div>
              <div>
                <div className="text-xs font-bold text-white/70">{t.branch}</div>
                <div className="text-sm font-black text-white">Bilimjolu</div>
              </div>
            </div>

            {/* Address */}
            <InfoRow
              icon={<MapPin className="w-4.5 h-4.5" style={{ color:'#4f46e5' }}/>}
              label={t.address}
              sub={t.floor}
            />

            {/* Walk */}
            <InfoRow
              icon={<Navigation className="w-4.5 h-4.5" style={{ color:'#10b981' }}/>}
              label={t.walk}
              sub={t.parking}
            />

            {/* Hours */}
            <InfoRow
              icon={<Clock className="w-4.5 h-4.5" style={{ color:'#f59e0b' }}/>}
              label={t.hoursOpen}
            />

            {/* Phone */}
            <a href={SCHOOL.phoneFull}
              className="flex items-center gap-3 p-4 rounded-2xl transition-all hover:scale-[1.02]"
              style={{ background:'white', border:'1px solid rgba(79,70,229,0.12)' }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background:'rgba(79,70,229,0.1)' }}>
                <Phone className="w-4.5 h-4.5" style={{ color:'#4f46e5' }}/>
              </div>
              <div className="flex-1">
                <div className="text-xs font-bold" style={{ color:'#64748b' }}>{t.phoneLabel}</div>
                <div className="text-sm font-black" style={{ color:'#1e1b4b' }}>{SCHOOL.phone}</div>
              </div>
              <ChevronRight className="w-4 h-4" style={{ color:'#94a3b8' }}/>
            </a>

            {/* Social buttons */}
            <div className="grid grid-cols-2 gap-3">
              <a href={SCHOOL.instagram} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition-all hover:scale-[1.02]"
                style={{ background:'linear-gradient(135deg,#f43f5e,#ec4899)', color:'white' }}>
                <InstagramIcon className="w-4 h-4"/>
                Instagram
              </a>
              <a href={SCHOOL.whatsapp} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition-all hover:scale-[1.02]"
                style={{ background:'linear-gradient(135deg,#22c55e,#16a34a)', color:'white' }}>
                <MessageCircle className="w-4 h-4"/>
                WhatsApp
              </a>
            </div>

            {/* Map action buttons */}
            <a href={SCHOOL.twoGisDirections} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-sm text-white transition-all hover:-translate-y-0.5"
              style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
              <Navigation className="w-4 h-4"/>
              {t.directions}
            </a>

            <a href={SCHOOL.twoGisUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-sm transition-all hover:-translate-y-0.5"
              style={{ background:'white', border:'1px solid rgba(79,70,229,0.15)', color:'#4f46e5' }}>
              <ExternalLink className="w-4 h-4"/>
              {t.openMap}
            </a>
          </div>

          {/* ── Map ── */}
          <div className="lg:col-span-3 rounded-2xl overflow-hidden relative"
            style={{ minHeight: 480, border:'1px solid rgba(79,70,229,0.12)' }}>

            {!mapLoaded ? (
              /* Placeholder */
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4"
                style={{ background:'linear-gradient(135deg,#f0f4ff,#e8edff)' }}>
                {/* Mini static map illustration */}
                <div className="w-full h-full absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
                  <svg viewBox="0 0 400 300" className="w-full h-full" fill="none">
                    {/* Roads */}
                    <line x1="0" y1="150" x2="400" y2="150" stroke="#94a3b8" strokeWidth="8"/>
                    <line x1="200" y1="0" x2="200" y2="300" stroke="#94a3b8" strokeWidth="8"/>
                    <line x1="0" y1="80" x2="400" y2="80" stroke="#cbd5e1" strokeWidth="4"/>
                    <line x1="0" y1="220" x2="400" y2="220" stroke="#cbd5e1" strokeWidth="4"/>
                    <line x1="100" y1="0" x2="100" y2="300" stroke="#cbd5e1" strokeWidth="4"/>
                    <line x1="300" y1="0" x2="300" y2="300" stroke="#cbd5e1" strokeWidth="4"/>
                    {/* Blocks */}
                    {[[10,90,80,50],[120,90,70,50],[210,90,80,50],[310,90,80,50],
                      [10,160,80,50],[120,160,70,50],[210,160,80,50],[310,160,50,50]].map(([x,y,w,h],i)=>(
                      <rect key={i} x={x} y={y} width={w} height={h} rx="4" fill="#e2e8f0" opacity="0.8"/>
                    ))}
                    {/* Pin */}
                    <circle cx="200" cy="150" r="16" fill="#4f46e5" opacity="0.9"/>
                    <circle cx="200" cy="150" r="6"  fill="white"/>
                    <circle cx="200" cy="150" r="30" fill="#4f46e5" opacity="0.15"/>
                  </svg>
                </div>
                <div className="relative z-10 text-center">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl"
                    style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
                    <MapPin className="w-8 h-8 text-white"/>
                  </div>
                  <div className="font-black text-lg mb-1" style={{ color:'#1e1b4b' }}>Bilimjolu</div>
                  <div className="text-sm mb-1" style={{ color:'#64748b' }}>{t.address}</div>
                  <div className="text-xs mb-5" style={{ color:'#94a3b8' }}>{t.floor}</div>
                  <button onClick={() => setMapLoaded(true)}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white shadow-lg mx-auto transition-all hover:scale-105"
                    style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
                    <MapPin className="w-4 h-4"/>
                    {t.showMap}
                  </button>
                  <p className="text-xs mt-2" style={{ color:'#94a3b8' }}>{t.mapHint}</p>
                </div>
              </div>
            ) : (
              <iframe
                src={SCHOOL.googleMapsEmbed}
                width="100%"
                height="100%"
                style={{ border:'none', minHeight:480, display:'block' }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={t.mapTitle}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── Helper: info row ─────────────────────────────────────────────── */
function InfoRow({ icon, label, sub, subColor }: {
  icon: React.ReactNode
  label: string
  sub?: string
  subColor?: string
}) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-2xl"
      style={{ background:'white', border:'1px solid rgba(79,70,229,0.08)' }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ background:'rgba(79,70,229,0.08)' }}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-sm font-bold leading-snug" style={{ color:'#1e1b4b' }}>{label}</div>
        {sub && <div className="text-xs mt-0.5" style={{ color: subColor ?? '#64748b' }}>{sub}</div>}
      </div>
    </div>
  )
}

/* ── Instagram icon (lucide doesn't export it — inline SVG) ─── */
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
