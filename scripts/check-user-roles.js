const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function checkUserRoles() {
  try {
    const users = await prisma.user.findMany({
      where: {
        email: {
          not: null
        }
      },
      include: {
        userRoles: {
          include: {
            role: true
          }
        }
      },
      orderBy: {
        email: 'asc'
      }
    })

    console.log('\n=== ПОЛЬЗОВАТЕЛИ И ИХ РОЛИ ===\n')
    
    users.forEach(user => {
      const roles = user.userRoles.map(ur => ur.role.code).join(', ') || 'НЕТ РОЛЕЙ'
      console.log(`${user.email}`)
      console.log(`  Роли: ${roles}`)
      console.log(`  ID ролей: ${user.userRoles.map(ur => `${ur.role.code}(${ur.id.slice(0,8)})`).join(', ')}`)
      console.log()
    })

    console.log('\n=== ВСЕ РОЛИ В СИСТЕМЕ ===\n')
    const allRoles = await prisma.role.findMany()
    allRoles.forEach(role => {
      console.log(`${role.code} - ${JSON.stringify(role.name)}`)
    })

  } finally {
    await prisma.$disconnect()
  }
}

checkUserRoles()
