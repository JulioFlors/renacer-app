import { config } from 'dotenv'
import { fileURLToPath } from 'url'
import { join, dirname } from 'path'
import { hashPassword } from 'better-auth/crypto'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

config({ path: join(__dirname, '../../../.env') })

// Import dinámico después de cargar .env (en ESM los imports estáticos se evalúan antes)
const { default: prisma } = await import('../src/client')

interface SeedUserInput {
  name: string
  email: string
}

const ADMIN_USERS: SeedUserInput[] = [
  {
    name: 'Armando Martínez',
    email: 'amartinez.ve@gmail.com',
  },
  {
    name: 'Julio Flores',
    email: 'noesjulio@gmail.com',
  },
]

async function seedUsers() {
  const rawPassword = process.env.ADMIN_PASSWORD || 'Renacer2026!'

  if (rawPassword.length < 8) {
    throw new Error('ADMIN_PASSWORD debe tener al menos 8 caracteres.')
  }

  const hashedPassword = await hashPassword(rawPassword)

  for (const admin of ADMIN_USERS) {
    const user = await prisma.user.upsert({
      where: { email: admin.email },
      update: {
        name: admin.name,
        role: 'ADMIN',
        emailVerified: true,
      },
      create: {
        name: admin.name,
        email: admin.email,
        role: 'ADMIN',
        emailVerified: true,
      },
    })

    const existingAccount = await prisma.account.findFirst({
      where: {
        userId: user.id,
        providerId: 'credential',
      },
    })

    if (existingAccount) {
      await prisma.account.update({
        where: { id: existingAccount.id },
        data: {
          accountId: user.id,
          password: hashedPassword,
        },
      })
    } else {
      await prisma.account.create({
        data: {
          userId: user.id,
          accountId: user.id,
          providerId: 'credential',
          password: hashedPassword,
        },
      })
    }

    console.log(`✅ Usuario ADMIN listo: ${admin.name} <${admin.email}>`)
  }
}

async function seedDemoBirds() {
  const existingCount = await prisma.bird.count()

  if (existingCount > 0) {
    console.log(`ℹ️ Ya existen ${existingCount} ejemplares. Se omite carga demo.`)

    return
  }

  const abueloPaterno = await prisma.bird.create({
    data: {
      lockNumber: 'R-0001',
      plateNumber: 'P-101',
      sex: 'MALE',
      name: 'Relámpago',
      plumage: 'ZAMBO_COLORADO',
      plumageDetail: 'Zambo colorado retinto de pecho negro',
      bloodline: 'Asil × Español',
      weightGrams: 1920,
      recordDate: new Date('2023-03-14'),
      notes: 'Padrote fundador de la línea colorada.',
      status: 'DECOMMISSIONED',
      decommissionReason: 'DIED_IN_FIGHT',
      decommissionedAt: new Date('2025-11-20'),
      decommissionNotes:
        'Falleció en su tercera presentación tras combate parejo. Se conserva para genealogía.',
    },
  })

  const abuelaPaterna = await prisma.bird.create({
    data: {
      plateNumber: 'P-102',
      markNumber: 'M-014',
      sex: 'FEMALE',
      name: 'Zamba',
      plumage: 'ZAMBO_NEGRO',
      plumageDetail: 'Negro azabache con brillo acero',
      bloodline: 'Navajero clásico',
      weightGrams: 1480,
      recordDate: new Date('2023-05-02'),
      notes: 'Excelente madre reproductora.',
      status: 'ACTIVE',
    },
  })

  const padre = await prisma.bird.create({
    data: {
      lockNumber: 'R-0045',
      plateNumber: 'P-204',
      markNumber: 'M-088',
      sex: 'MALE',
      name: 'Centella',
      plumage: 'JIRO',
      plumageDetail: 'Jiro plateado',
      bloodline: 'Asil × Navajero',
      weightGrams: 1860,
      recordDate: new Date('2024-06-18'),
      notes: 'Rápido de boca y muy firme de pata.',
      status: 'ACTIVE',
      fatherId: abueloPaterno.id,
      motherId: abuelaPaterna.id,
    },
  })

  const madreA = await prisma.bird.create({
    data: {
      plateNumber: 'P-209',
      markNumber: 'M-091',
      sex: 'FEMALE',
      name: 'Pinta',
      plumage: 'PINTO',
      plumageDetail: 'Blanco con parches negros y castaños',
      bloodline: 'Puerto Rico',
      weightGrams: 1410,
      recordDate: new Date('2024-07-09'),
      notes: 'Cría pollos parejos y de buen tamaño.',
      status: 'ACTIVE',
    },
  })

  const madreB = await prisma.bird.create({
    data: {
      markNumber: 'M-112',
      sex: 'FEMALE',
      name: 'Ceniza',
      plumage: 'JABAO_CENIZO',
      plumageDetail: 'Barrado gris plata y pizarra',
      bloodline: 'Dominicana',
      weightGrams: 1390,
      recordDate: new Date('2024-09-25'),
      notes: 'Línea rápida, buena alzada.',
      status: 'ACTIVE',
    },
  })

  await prisma.bird.create({
    data: {
      lockNumber: 'R-0102',
      markNumber: 'M-215',
      sex: 'MALE',
      name: 'Trueno',
      plumage: 'MARANON',
      plumageDetail: 'Caoba con golilla ámbar y pecho canela',
      bloodline: 'Renacer F1',
      weightGrams: 1790,
      recordDate: new Date('2026-01-12'),
      notes: 'Pollo en cuido, hermano completo de Estrella.',
      status: 'ACTIVE',
      fatherId: padre.id,
      motherId: madreA.id,
    },
  })

  await prisma.bird.create({
    data: {
      markNumber: 'M-216',
      sex: 'FEMALE',
      name: 'Estrella',
      plumage: 'PINTO',
      plumageDetail: 'Blanco con parches negros y castaños',
      bloodline: 'Renacer F1',
      weightGrams: 1320,
      recordDate: new Date('2026-01-12'),
      notes: 'Reservada para cría.',
      status: 'ACTIVE',
      fatherId: padre.id,
      motherId: madreA.id,
    },
  })

  await prisma.bird.create({
    data: {
      lockNumber: 'R-0118',
      plateNumber: 'P-310',
      sex: 'MALE',
      name: 'Jabao Dorado Jr.',
      plumage: 'JABAO_DORADO',
      plumageDetail: 'Barrado crema dorado y marrón ámbar',
      bloodline: 'Renacer F1-B',
      weightGrams: 1740,
      recordDate: new Date('2026-03-04'),
      notes: 'Medio hermano paterno de Trueno y Estrella.',
      status: 'ACTIVE',
      fatherId: padre.id,
      motherId: madreB.id,
    },
  })

  console.log('✅ Datos demo sembrados (8 ejemplares con linaje completo).')
}

async function main() {
  console.log('🌱 Iniciando seed de Finca Renacer...')
  await seedUsers()

  const shouldSeedDemo = process.argv.includes('--demo') || process.env.SEED_DEMO === 'true'

  if (shouldSeedDemo) {
    await seedDemoBirds()
  }

  console.log('🏁 Seed finalizado correctamente.')
}

main()
  .catch((error: unknown) => {
    console.error('❌ Error ejecutando seed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
