import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { auth } from '@/lib/server'

export default async function LandingLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect('/auth/login?callbackUrl=/')
  }

  if (session.user.role !== 'ADMIN') {
    redirect('/auth/login')
  }

  return <>{children}</>
}
