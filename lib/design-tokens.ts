// BilimJolu Design System — Color Palette & Tokens
// All dashboard pages import from here for consistency

export const colors = {
  // Primary brand
  navy:    '#17172F',
  purple:  '#7856D9',
  lavender:'#F1ECFF',
  white:   '#FFFFFF',
  bgLight: '#F7F8FC',
  blue:    '#5B8DEF',
  green:   '#25B987',
  orange:  '#F5A742',
  red:     '#F25B5B',
  pink:    '#F472B6',
  cyan:    '#22D3EE',

  // Sidebar
  sidebarBg:      '#17172F',
  sidebarHover:   '#25254A',
  sidebarActive:  '#7856D9',
  sidebarText:    '#A8A8C8',
  sidebarTextActive: '#FFFFFF',

  // Cards
  cardBg:     '#FFFFFF',
  cardBorder: '#EEF0F8',

  // Gradients (as Tailwind class strings)
  gradPurple: 'from-[#7856D9] to-[#5B4AAA]',
  gradBlue:   'from-[#5B8DEF] to-[#3B72D9]',
  gradGreen:  'from-[#25B987] to-[#1A9970]',
  gradOrange: 'from-[#F5A742] to-[#E08C2A]',
  gradRed:    'from-[#F25B5B] to-[#D94444]',
  gradNavy:   'from-[#17172F] to-[#2A2A55]',
  gradCyan:   'from-[#22D3EE] to-[#06B6D4]',
  gradPink:   'from-[#F472B6] to-[#EC4899]',
} as const

export const chart = {
  purple:  '#7856D9',
  blue:    '#5B8DEF',
  green:   '#25B987',
  orange:  '#F5A742',
  red:     '#F25B5B',
  cyan:    '#22D3EE',
  pink:    '#F472B6',
  navy:    '#3B3B6E',
  grid:    '#EEF0F8',
  tooltip: '#17172F',
} as const

// Role → redirect path mapping
export const ROLE_ROUTES: Record<string, string> = {
  student:        '/dashboard/student',
  parent:         '/dashboard/parent',
  teacher:        '/dashboard/teacher',
  homeroom:       '/dashboard/teacher',
  admin:          '/admin/dashboard',
  director:       '/admin/dashboard',
  accountant:     '/admin/finance',
  super_admin:    '/admin/dashboard',
}

export type DashboardRole = keyof typeof ROLE_ROUTES
