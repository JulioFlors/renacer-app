import type { Metadata } from 'next'

import { BirdDetailView } from './ui/BirdDetailView'

import { getBirdDetail } from '@/actions'
import { PageNotFound } from '@/components'

export const metadata: Metadata = {
  title: 'Ficha del ejemplar',
}

export const dynamic = 'force-dynamic'

export default async function BirdDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const result = await getBirdDetail(id)

  if (!result.ok || !result.data) {
    return (
      <PageNotFound
        backHref="/ejemplares"
        backLabel="Volver al directorio"
        description="No encontramos ningún ejemplar con ese identificador."
        title="Ejemplar no encontrado"
      />
    )
  }

  return <BirdDetailView bird={result.data} />
}
