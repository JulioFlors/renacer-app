import { headers } from 'next/headers'

import { HomeLandingView } from './ui/HomeLandingView'

import { getDashboardCounts, getHomeShowcaseBirds } from '@/actions'
import { auth } from '@/lib/server'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [session, counts, showcaseBirds] = await Promise.all([
    auth.api.getSession({ headers: await headers() }),
    getDashboardCounts(),
    getHomeShowcaseBirds(3),
  ])

  const userName = session?.user?.name || 'Armando Martínez'

  return <HomeLandingView counts={counts} showcaseBirds={showcaseBirds} userName={userName} />
}
