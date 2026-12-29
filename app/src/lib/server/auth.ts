import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { passkey } from '@better-auth/passkey'
import { prisma } from '@package/database'

const isVercel = process.env.VERCEL === '1'

const defaultBaseUrl = isVercel ? 'https://renacer.pristinoplant.com' : 'http://localhost:3000'
const configuredBaseUrl = process.env.BETTER_AUTH_URL || defaultBaseUrl
const parsedBaseUrl = new URL(configuredBaseUrl)

const trustedOriginsSet = new Set<string>([
  'http://localhost:3000',
  'http://192.168.0.20:3000',
  'http://192.168.0.227:3000',
  'https://renacer.pristinoplant.com',
  configuredBaseUrl,
])

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // Acceso privado exclusivo para Finca Renacer (sin registro público)
    disableSignUp: true,
  },
  advanced: {
    // Cookie aislada para nunca colisionar con sesiones de pristinoplant.com
    cookiePrefix: 'renacer',
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: 'USER',
        input: false,
      },
    },
  },
  plugins: [
    passkey({
      rpName: 'Finca Renacer',
      rpID: parsedBaseUrl.hostname,
      origin: parsedBaseUrl.origin,
    }),
  ],
  baseURL: configuredBaseUrl,
  trustedOrigins: Array.from(trustedOriginsSet),
})
