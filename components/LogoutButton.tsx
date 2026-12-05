'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import { LogOut, Loader2 } from 'lucide-react'

/** Personal data the cabinet keeps on the device — removed on logout */
const LOCAL_KEYS = ['bilim_name', 'bilim_avatar', 'bilim_total_score', 'bilim_posts_seen']

/** Ends the NextAuth session, clears local profile data and goes to the start page. */
export function LogoutButton({
  label, className, style,
}: { label: string; className?: string; style?: React.CSSProperties }) {
  const [busy, setBusy] = useState(false)

  async function logout() {
    setBusy(true)
    try {
      LOCAL_KEYS.forEach(k => localStorage.removeItem(k))
      await signOut({ callbackUrl: '/' })
    } catch {
      window.location.href = '/'
    }
  }

  return (
    <button type="button" onClick={logout} disabled={busy} className={className} style={style}>
      {busy
        ? <Loader2 className="w-4 h-4 flex-shrink-0 animate-spin" />
        : <LogOut className="w-4 h-4 flex-shrink-0" strokeWidth={2} />}
      {label}
    </button>
  )
}
