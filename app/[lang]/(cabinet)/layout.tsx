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

  // Check if user has teacher role
  const teacherRole = await prisma.role.findUnique({
    where: { code: 'teacher' }
  })

  if (teacherRole) {
    const userHasTeacherRole = await prisma.userRole.findFirst({
      where: {
        userId: session.user.id,
        roleId: teacherRole.id
      }
    })

    // If user has teacher role, redirect to teacher dashboard
    if (userHasTeacherRole) {
      redirect('/ru/dashboard/teacher')
    }
  }

  return session.user.id
}

// Sidebar + header stay in place on every cabinet page; only the content changes.
export default async function CabinetLayout({ children }: { children: React.ReactNode }) {
  // Check if user should be redirected to teacher dashboard
  await checkUserRole()
  
  return <CabinetShell>{children}</CabinetShell>
}
