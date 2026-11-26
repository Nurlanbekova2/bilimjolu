'use client'

import React from 'react'
import { Autoplay, Pagination } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import 'swiper/css/pagination'
import { BookOpen, CheckCheck, GraduationCap } from 'lucide-react'

type RoleItem = {
  title: string
  features: string[]
  href: string
  icon: 'student' | 'teacher'
  grad: string
}

export default function RoleCarousel({ items }: { items: RoleItem[] }) {
  const roleIcons = {
    student: GraduationCap,
    teacher: BookOpen,
  }
  return (
    <Swiper
      modules={[Autoplay, Pagination]}
      loop
      speed={700}
      autoplay={{ delay: 3200, disableOnInteraction: false, pauseOnMouseEnter: true }}
      pagination={{ clickable: true }}
      spaceBetween={20}
      slidesPerView={1}
      breakpoints={{
        640: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      }}
      className="role-swiper"
    >
      {items.map(({ title, features, href, icon, grad }) => {
        const Icon = roleIcons[icon]
        return (
        <SwiperSlide key={title} className="h-auto">
          <article className="card-hover h-full rounded-2xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="px-6 py-5 flex items-center gap-4"
              style={{ background: `linear-gradient(135deg,${grad})` }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.18)' }}>
                <Icon className="w-6 h-6 text-white" strokeWidth={1.75} />
              </div>
              <a href={href} className="text-xl font-black text-white underline-offset-4 hover:underline">
                {title}
              </a>
            </div>
            <ul className="p-5 space-y-2.5">
              {features.map(feature => (
                <li key={feature} className="flex items-center gap-2.5 text-sm"
                  style={{ color: 'rgba(255,255,255,0.75)' }}>
                  <CheckCheck className="w-4 h-4 flex-shrink-0" style={{ color: '#C4A882' }} />
                  {feature}
                </li>
              ))}
            </ul>
          </article>
        </SwiperSlide>
        )
      })}
    </Swiper>
  )
}
