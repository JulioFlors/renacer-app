import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { passkey } from '@better-auth/passkey'
import { prisma } from '@package/database'

function normalizeOrigin(rawUrl: string | undefined): string | null {
  const trimmed = rawUrl?.trim()

  if (!trimmed) {
    return null
  }

  const candidate =
    trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`

  try {
    return new URL(candidate).origin
  } catch {
    return null
  }
}

const isVercel = process.env.VERCEL === '1'
const isVercelPreview = process.env.VERCEL_ENV === 'preview'

const vercelBranchOrigin = normalizeOrigin(process.env.VERCEL_BRANCH_URL)
const vercelDeploymentOrigin = normalizeOrigin(process.env.VERCEL_URL)
const configuredEnvOrigin = normalizeOrigin(process.env.BETTER_AUTH_URL)
const publicAppOrigin = normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL)

const defaultBaseUrl = isVercelPreview
  ? (vercelBranchOrigin ?? vercelDeploymentOrigin ?? 'https://renacer.pristinoplant.com')
  : isVercel
    ? 'https://renacer.pristinoplant.com'
    : 'http://localhost:3000'

const configuredBaseUrl = configuredEnvOrigin ?? defaultBaseUrl
const parsedBaseUrl = new URL(configuredBaseUrl)

const trustedOriginsSet = new Set<string>([
  'http://localhost:3000',
  'http://192.168.0.20:3000',
  'http://192.168.0.227:3000',
  'https://renacer.pristinoplant.com',
  configuredBaseUrl,
])

if (vercelBranchOrigin) {
  trustedOriginsSet.add(vercelBranchOrigin)
}

if (vercelDeploymentOrigin) {
  trustedOriginsSet.add(vercelDeploymentOrigin)
}

if (publicAppOrigin) {
  trustedOriginsSet.add(publicAppOrigin)
}

const passkeyOriginsSet = new Set<string>([parsedBaseUrl.origin])

if (isVercelPreview) {
  if (vercelBranchOrigin) {
    passkeyOriginsSet.add(vercelBranchOrigin)
  }

  if (vercelDeploymentOrigin) {
    passkeyOriginsSet.add(vercelDeploymentOrigin)
  }
}

const passkeyOrigins = Array.from(passkeyOriginsSet)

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
      origin: passkeyOrigins.length === 1 ? passkeyOrigins[0] : passkeyOrigins,
    }),
  ],
  baseURL: configuredBaseUrl,
  trustedOrigins: Array.from(trustedOriginsSet),
})
