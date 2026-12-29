import type { Metadata } from 'next'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@package/database'

import { AccountView, type AccountUser, type SerializedPasskey } from './ui/AccountView'

import { auth } from '@/lib/server'

export const metadata: Metadata = {
  title: 'Cuenta y seguridad',
}

export const dynamic = 'force-dynamic'

export default async function CuentaPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect('/auth/login?callbackUrl=/cuenta')
  }

  const passkeys = await prisma.passkey.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      deviceType: true,
      backedUp: true,
      transports: true,
      createdAt: true,
    },
  })

  const user: AccountUser = {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role === 'ADMIN' ? 'ADMIN' : 'USER',
  }

  const initialPasskeys: SerializedPasskey[] = passkeys.map((item) => ({
    id: item.id,
    name: item.name,
    deviceType: item.deviceType,
    backedUp: item.backedUp,
    transports: item.transports,
    createdAt: item.createdAt ? item.createdAt.toISOString() : null,
  }))

  return <AccountView initialPasskeys={initialPasskeys} user={user} />
}
