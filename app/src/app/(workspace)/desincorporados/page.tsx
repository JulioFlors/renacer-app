import type { Metadata } from 'next'

import { DecommissionedArchiveView } from './ui/DecommissionedArchiveView'

import { searchBirds } from '@/actions'

export const metadata: Metadata = {
  title: 'Desincorporados',
}

export const dynamic = 'force-dynamic'

export default async function DesincorporadosPage() {
  const result = await searchBirds({ status: 'DECOMMISSIONED' })

  return <DecommissionedArchiveView initialBirds={result.ok && result.data ? result.data : []} />
}
