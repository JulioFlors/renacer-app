import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { Footer, Header, Sidebar } from '@/components'
import { auth } from '@/lib/server'

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect('/auth/login?callbackUrl=/ejemplares')
  }

  if (session.user.role !== 'ADMIN') {
    redirect('/auth/login')
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <Sidebar />

      <main className="tds-sm:px-9 tds-xl:px-12 mx-auto mt-14 w-full max-w-7xl grow px-6 pt-9 pb-12">
        {children}
      </main>

      <Footer />
    </div>
  )
}
