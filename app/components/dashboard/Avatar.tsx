import React from 'react'

const GRAD_PAIRS = [
  'from-[#334155] to-[#5B8DEF]',
  'from-[#25B987] to-[#5B8DEF]',
  'from-[#F5A742] to-[#F25B5B]',
  'from-[#22D3EE] to-[#334155]',
  'from-[#F472B6] to-[#334155]',
]

function getGrad(name: string) {
  const idx = (name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % GRAD_PAIRS.length
  return GRAD_PAIRS[idx]
}

interface AvatarProps {
  name: string
  src?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const SIZE = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-11 h-11 text-base', xl: 'w-16 h-16 text-xl' }

export function Avatar({ name, src, size = 'md' }: AvatarProps) {
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
  if (src) {
    return <img src={src} alt={name} className={`${SIZE[size]} rounded-full object-cover ring-2 ring-white`} />
  }
  return (
    <div className={`${SIZE[size]} rounded-full bg-gradient-to-br ${getGrad(name)} flex items-center justify-center text-white font-bold ring-2 ring-white flex-shrink-0`}>
      {initials}
    </div>
  )
}
