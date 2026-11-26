'use client'

import React from 'react'
import { Autoplay, FreeMode } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import 'swiper/css/free-mode'

type Stat = {
  value: string
  label: string
}

const COLORS = {
  navy: '#1A2744',
  brownLt: '#C4A882',
  beigeD: '#E2D9CB',
}

export default function StatsCarousel({ items }: { items: Stat[] }) {
  return (
    <div
      className="border-y py-5"
      style={{ borderColor: COLORS.beigeD, background: '#FFFFFF' }}>
      <div className="max-w-7xl mx-auto px-5">
        <Swiper
          modules={[Autoplay, FreeMode]}
          freeMode={{ enabled: true, momentum: true }}
          loop
          speed={900}
          autoplay={{ delay: 2200, disableOnInteraction: false, pauseOnMouseEnter: true }}
          slidesPerView={1}
          spaceBetween={0}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          a11y={{ enabled: true }}
          className="stats-swiper"
        >
          {items.map(({ value, label }) => (
            <SwiperSlide key={label}>
              <div
                className="px-4 py-1 text-center border-r"
                style={{ borderColor: COLORS.beigeD }}>
                <div className="text-2xl md:text-3xl font-black" style={{ color: COLORS.navy }}>{value}</div>
                <div className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest mt-1" style={{ color: COLORS.brownLt }}>{label}</div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  )
}
