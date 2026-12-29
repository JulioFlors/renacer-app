import type { Metadata } from 'next'

import { BirdsDirectoryView } from './ui/BirdsDirectoryView'

import { searchBirds } from '@/actions'

export const metadata: Metadata = {
  title: 'Ejemplares',
}

export const dynamic = 'force-dynamic'

export default async function EjemplaresPage() {
  const result = await searchBirds({ status: 'ALL' })

  return <BirdsDirectoryView initialBirds={result.ok && result.data ? result.data : []} />
}
