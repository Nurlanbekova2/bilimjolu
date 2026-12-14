import { CabinetShell } from './cabinet'
import { auth } from '@/auth'

// Sidebar + header stay in place on every cabinet page; only the content changes.
export default async function CabinetLayout({ children }: { children: React.ReactNode }) {
  // Simply check authentication (middleware already does this, but double-check)
  const session = await auth()
  
  if (!session?.user?.id) {
    // This should not happen due to middleware, but just in case
    return null
  }
  
  return <CabinetShell>{children}</CabinetShell>
}
