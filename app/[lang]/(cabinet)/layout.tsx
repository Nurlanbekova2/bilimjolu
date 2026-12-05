import { CabinetShell } from './cabinet'

// Sidebar + header stay in place on every cabinet page; only the content changes.
export default function CabinetLayout({ children }: LayoutProps<'/[lang]'>) {
  return <CabinetShell>{children}</CabinetShell>
}
