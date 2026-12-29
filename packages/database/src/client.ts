import { Pool, type PoolConfig } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'

import { PrismaClient } from './generated/prisma/client'

const Colors = {
  RESET: '\x1b[0m',
  RED: '\x1b[91m',
  GREEN: '\x1b[92m',
  BLUE: '\x1b[94m',
}

const isVercel = process.env.VERCEL === '1'

const prismaClientSingleton = () => {
  let connectionString = process.env.DATABASE_URL

  if (!isVercel && process.env.DATABASE_URL_UNPOOLED) {
    connectionString = process.env.DATABASE_URL_UNPOOLED
  }

  if (!connectionString) {
    throw new Error(
      `❌ ${Colors.RED}No se encontró ninguna URL de base de datos definida para Renacer.${Colors.RESET}`,
    )
  }

  let sslMode: string | undefined
  let connectTimeoutSeconds = isVercel ? 15 : 30

  try {
    const parsedUrl = new URL(connectionString)

    sslMode = parsedUrl.searchParams.get('sslmode')?.toLowerCase()

    const existingConnectTimeout = parsedUrl.searchParams.get('connect_timeout')
    const parsedConnectTimeout = existingConnectTimeout ? Number(existingConnectTimeout) : NaN

    if (Number.isFinite(parsedConnectTimeout) && parsedConnectTimeout > 0) {
      connectTimeoutSeconds = parsedConnectTimeout
    } else {
      parsedUrl.searchParams.set('connect_timeout', String(connectTimeoutSeconds))
    }

    if (!parsedUrl.searchParams.has('pool_timeout')) {
      parsedUrl.searchParams.set('pool_timeout', isVercel ? '15' : '30')
    }

    connectionString = parsedUrl.toString()
  } catch (error) {
    console.error('⚠️ [Prisma Renacer] No se pudo parsear DATABASE_URL:', error)
  }

  let sslConfig: PoolConfig['ssl']

  if (sslMode === 'disable') {
    sslConfig = false
  } else if (sslMode === 'verify-full' || sslMode === 'verify-ca') {
    sslConfig = { rejectUnauthorized: true }
  } else if (sslMode === 'require') {
    sslConfig = { rejectUnauthorized: false }
  } else {
    sslConfig = isVercel ? { rejectUnauthorized: true } : false
  }

  const poolConfig: PoolConfig = {
    connectionString,
    ssl: sslConfig,
    connectionTimeoutMillis: connectTimeoutSeconds * 1000,
    idleTimeoutMillis: 10000,
    // Pool ligero para no competir por conexiones con PristinoPlant en el VPS
    max: isVercel ? 2 : 5,
  }

  const pool = new Pool(poolConfig)
  const adapter = new PrismaPg(pool)

  if (process.env.NODE_ENV !== 'production') {
    const maskedUrl = connectionString.replace(/:([^:@]+)@/, ':****@')

    console.log(`${Colors.GREEN}🌱 [Prisma Renacer] Conectado a: ${maskedUrl}${Colors.RESET}`)
  }

  return new PrismaClient({ adapter })
}

type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>

const prismaGlobal = globalThis as unknown as {
  prismaRenacer: PrismaClientSingleton | undefined
}

const getPrismaClient = (): PrismaClientSingleton => {
  if (!prismaGlobal.prismaRenacer) {
    prismaGlobal.prismaRenacer = prismaClientSingleton()
  }

  return prismaGlobal.prismaRenacer
}

const prisma: PrismaClientSingleton = new Proxy({} as PrismaClientSingleton, {
  get(_target, prop) {
    if (prop === 'then') {
      return undefined
    }

    const client = getPrismaClient()
    const value: unknown = Reflect.get(client, prop, client)

    return typeof value === 'function' ? value.bind(client) : value
  },
})

export default prisma
