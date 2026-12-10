import { CabinetShell } from './cabinet'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// Check if user has teacher role and redirect if needed
async function checkUserRole() {
  const session = await auth()
  
  if (!session?.user?.id) {
    return null
  }

  // Get all user roles
  const userRoles = await prisma.userRole.findMany({
    where: {
      userId: session.user.id
    },
    include: {
      role: true
    }
  })

  const roleCodes = userRoles.map(ur => ur.role.code)
  
  // If user has teacher role BUT NOT student role, redirect to teacher dashboard
  const hasTeacher = roleCodes.includes('teacher')
  const hasStudent = roleCodes.includes('student')
  
  if (hasTeacher && !hasStudent) {
    redirect('/ru/dashboard/teacher')
  }

  return session.user.id
}

// Sidebar + header stay in place on every cabinet page; only the content changes.
export default async function CabinetLayout({ children }: { children: React.ReactNode }) {
  // Check if user should be redirected to teacher dashboard
  await checkUserRole()
  
  return <CabinetShell>{children}</CabinetShell>
}
