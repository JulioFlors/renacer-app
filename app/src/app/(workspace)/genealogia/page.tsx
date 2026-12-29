import type { Metadata } from 'next'

import { GenealogyExplorerView } from './ui/GenealogyExplorerView'

import { getBirdDetail, getParentOptions } from '@/actions'

export const metadata: Metadata = {
  title: 'Genealogía',
}

export const dynamic = 'force-dynamic'

export default async function GenealogiaPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const { id } = await searchParams
  const optionsRes = await getParentOptions()
  const options = optionsRes.ok && optionsRes.data ? optionsRes.data : []

  const selectedId = id || options[0]?.id
  const detailRes = selectedId ? await getBirdDetail(selectedId) : null
  const selectedDetail = detailRes && detailRes.ok && detailRes.data ? detailRes.data : null

  return <GenealogyExplorerView options={options} selectedDetail={selectedDetail} />
}
