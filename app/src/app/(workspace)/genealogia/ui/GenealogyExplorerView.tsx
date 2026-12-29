'use client'

import type { BirdDetail, BirdParentBrief } from '@/interfaces'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { IoOpenOutline, IoSearchOutline } from 'react-icons/io5'

import {
  Badge,
  BirdPixelAvatar,
  BirdStatusBadge,
  Card,
  Heading,
  Input,
  PedigreeTree,
} from '@/components'
import { PLUMAGE_SHORT_LABELS, SEX_LABELS } from '@/config'
import { getPrimaryCode } from '@/lib'

interface GenealogyExplorerViewProps {
  options: BirdParentBrief[]
  selectedDetail: BirdDetail | null
}

export function GenealogyExplorerView({ options, selectedDetail }: GenealogyExplorerViewProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase()

    if (!q) return options.slice(0, 30)

    return options
      .filter((opt) =>
        [opt.lockNumber, opt.plateNumber, opt.markNumber, opt.name, opt.bloodline]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 30)
  }, [options, search])

  return (
    <div className="fade-in flex flex-col gap-6">
      <Heading
        description="Selecciona cualquier ejemplar (activo o desincorporado) para consultar rápidamente sus padres, abuelos, hermanos y descendencia."
        title="Árbol Genealógico"
      />

      <div className="tds-lg:grid-cols-12 grid grid-cols-1 gap-6">
        {/* Lista buscable de ejemplares */}
        <Card className="tds-lg:col-span-4 flex flex-col gap-3 p-4">
          <div className="relative">
            <IoSearchOutline className="text-secondary pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input
              aria-label="Buscar ejemplar para consultar linaje"
              className="pl-9"
              placeholder="Buscar candado, placa, marcaje..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex max-h-[60vh] flex-col gap-1.5 overflow-y-auto pr-0.5">
            {filteredOptions.length === 0 ? (
              <p className="text-secondary py-8 text-center text-xs">
                Sin ejemplares que coincidan con la búsqueda.
              </p>
            ) : (
              filteredOptions.map((item) => {
                const code = getPrimaryCode(item)
                const isSelected = selectedDetail?.id === item.id

                return (
                  <button
                    key={item.id}
                    className={`focus-ring-inset flex w-full cursor-pointer items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors duration-200 ${
                      isSelected
                        ? 'border-action bg-action/10'
                        : 'border-transparent hover:border-input-outline hover:bg-hover-overlay/50'
                    }`}
                    type="button"
                    onClick={() => router.push(`/genealogia?id=${item.id}`)}
                  >
                    <BirdPixelAvatar
                      plumage={item.plumage}
                      sex={item.sex}
                      size="xs"
                      status={item.status}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-primary truncate text-xs font-bold">
                        {item.name || `${code.label} ${code.value}`}
                      </p>
                      <p className="text-secondary truncate text-[11px]">
                        {item.name ? `${code.label} ${code.value} · ` : ''}
                        {SEX_LABELS[item.sex]} · {PLUMAGE_SHORT_LABELS[item.plumage]}
                      </p>
                    </div>
                    <BirdStatusBadge status={item.status} />
                  </button>
                )
              })
            )}
          </div>
        </Card>

        {/* Visualización genealógica */}
        <div className="tds-lg:col-span-8 flex flex-col gap-4">
          {!selectedDetail ? (
            <Card className="flex min-h-72 flex-col items-center justify-center p-10 text-center">
              <p className="text-primary text-base font-bold">Selecciona un ejemplar</p>
              <p className="text-secondary mt-1 max-w-sm text-xs">
                {options.length === 0
                  ? 'Aún no hay ejemplares registrados para mostrar genealogía.'
                  : 'Elige un ave en la lista para ver su árbol ascendente, hermanos e hijos.'}
              </p>
            </Card>
          ) : (
            <>
              <Card className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
                <div className="flex items-center gap-3.5">
                  <BirdPixelAvatar
                    plumage={selectedDetail.plumage}
                    sex={selectedDetail.sex}
                    size="md"
                    status={selectedDetail.status}
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-primary text-lg font-bold">
                        {selectedDetail.name ||
                          `${getPrimaryCode(selectedDetail).label} ${getPrimaryCode(selectedDetail).value}`}
                      </h2>
                      <BirdStatusBadge
                        showReason
                        reason={selectedDetail.decommissionReason}
                        status={selectedDetail.status}
                      />
                    </div>
                    <p className="text-secondary text-xs">
                      {SEX_LABELS[selectedDetail.sex]} ·{' '}
                      {PLUMAGE_SHORT_LABELS[selectedDetail.plumage]}
                      {selectedDetail.bloodline ? ` · ${selectedDetail.bloodline}` : ''}
                    </p>
                  </div>
                </div>

                <Link
                  className="focus-ring text-action hover:text-action-hover inline-flex items-center gap-1.5 rounded text-xs font-semibold"
                  href={`/ejemplares/${selectedDetail.id}`}
                >
                  <span>Abrir ficha completa</span>
                  <IoOpenOutline className="h-3.5 w-3.5" />
                </Link>
              </Card>

              <PedigreeTree bird={selectedDetail} />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Card className="p-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="text-primary text-xs font-bold tracking-wider uppercase">
                      Hermanos completos
                    </h3>
                    <Badge size="sm" variant="secondary">
                      {selectedDetail.fullSiblings.length}
                    </Badge>
                  </div>
                  {selectedDetail.fullSiblings.length === 0 ? (
                    <p className="text-secondary/75 text-xs">Sin registros.</p>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {selectedDetail.fullSiblings.map((item) => (
                        <Link
                          key={item.id}
                          className="focus-ring-inset hover:bg-hover-overlay flex items-center gap-2.5 rounded-lg p-1.5 transition-colors"
                          href={`/genealogia?id=${item.id}`}
                        >
                          <BirdPixelAvatar
                            plumage={item.plumage}
                            sex={item.sex}
                            size="xs"
                            status={item.status}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-primary truncate text-xs font-semibold">
                              {item.name || getPrimaryCode(item).value}
                            </p>
                            <p className="text-secondary text-[11px]">
                              {SEX_LABELS[item.sex]} · {PLUMAGE_SHORT_LABELS[item.plumage]}
                            </p>
                          </div>
                          <BirdStatusBadge status={item.status} />
                        </Link>
                      ))}
                    </div>
                  )}
                </Card>

                <Card className="p-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="text-primary text-xs font-bold tracking-wider uppercase">
                      Descendencia (Hijos)
                    </h3>
                    <Badge size="sm" variant="secondary">
                      {selectedDetail.offspring.length}
                    </Badge>
                  </div>
                  {selectedDetail.offspring.length === 0 ? (
                    <p className="text-secondary/75 text-xs">Sin registros.</p>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {selectedDetail.offspring.map((item) => (
                        <Link
                          key={item.id}
                          className="focus-ring-inset hover:bg-hover-overlay flex items-center gap-2.5 rounded-lg p-1.5 transition-colors"
                          href={`/genealogia?id=${item.id}`}
                        >
                          <BirdPixelAvatar
                            plumage={item.plumage}
                            sex={item.sex}
                            size="xs"
                            status={item.status}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-primary truncate text-xs font-semibold">
                              {item.name || getPrimaryCode(item).value}
                            </p>
                            <p className="text-secondary text-[11px]">
                              {SEX_LABELS[item.sex]} · {PLUMAGE_SHORT_LABELS[item.plumage]}
                            </p>
                          </div>
                          <BirdStatusBadge status={item.status} />
                        </Link>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
