'use client'

import type { DecommissionReason } from '@package/database/enums'
import type { BirdSummary } from '@/interfaces'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { IoArchiveOutline, IoCloseOutline, IoRefreshOutline } from 'react-icons/io5'

import {
  Badge,
  BirdPixelAvatar,
  BirdStatusBadge,
  Button,
  Card,
  FilterSliceBar,
  Heading,
  Input,
  SearchIcon,
} from '@/components'
import { reactivateBird } from '@/actions'
import { DECOMMISSION_REASON_OPTIONS, PLUMAGE_SHORT_LABELS, SEX_LABELS } from '@/config'
import { useToast } from '@/hooks'
import { formatShortDate, getPrimaryCode } from '@/lib'

interface DecommissionedArchiveViewProps {
  initialBirds: BirdSummary[]
}

const REASON_FILTER_LABELS: Record<DecommissionReason, string> = {
  DIED_IN_FIGHT: 'En pelea',
  DIED_ILLNESS: 'Enfermedad',
  DIED_ACCIDENT: 'Accidente',
  DIED_NATURAL: 'Natural',
  SOLD: 'Vendido',
  GIFTED: 'Regalado',
  LOST_STOLEN: 'Extraviado',
  OTHER: 'Otro',
}

export function DecommissionedArchiveView({ initialBirds }: DecommissionedArchiveViewProps) {
  const router = useRouter()
  const { success, error: toastError } = useToast()

  const [birds, setBirds] = useState<BirdSummary[]>(initialBirds)
  const [searchQuery, setSearchQuery] = useState('')
  const [reasonFilter, setReasonFilter] = useState<DecommissionReason | 'ALL'>('ALL')
  const [selectedMonth, setSelectedMonth] = useState<string | undefined>(undefined)
  const [reactivatingId, setReactivatingId] = useState<string | null>(null)

  const filteredBirds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    return birds.filter((bird) => {
      if (reasonFilter !== 'ALL' && bird.decommissionReason !== reasonFilter) return false
      if (
        selectedMonth &&
        (!bird.decommissionedAt || bird.decommissionedAt.slice(0, 7) !== selectedMonth)
      ) {
        return false
      }
      if (!q) return true

      return [
        bird.lockNumber,
        bird.plateNumber,
        bird.markNumber,
        bird.name,
        bird.bloodline,
        bird.decommissionNotes,
        bird.notes,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [birds, searchQuery, reasonFilter, selectedMonth])

  const handleReactivate = async (id: string) => {
    setReactivatingId(id)
    try {
      const res = await reactivateBird(id)

      if (!res.ok) {
        toastError(res.message || 'No se pudo reactivar.')

        return
      }

      setBirds((prev) => prev.filter((b) => b.id !== id))
      success(res.message || 'Ejemplar reactivado y devuelto a Activos.')
      router.refresh()
    } finally {
      setReactivatingId(null)
    }
  }

  return (
    <div className="fade-in flex flex-col gap-6">
      <Heading
        description={`Archivo histórico de ${birds.length} ${birds.length === 1 ? 'ejemplar desincorporado' : 'ejemplares desincorporados'}. Ningún registro se elimina para conservar la descendencia y el linaje.`}
        title="Desincorporados"
      />

      <div className="flex flex-col gap-3">
        <div className="relative">
          <SearchIcon className="text-secondary pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2" />
          <Input
            aria-label="Buscar en desincorporados"
            className="pr-9 pl-10"
            placeholder="Buscar por candado, placa, marcaje, nombre u observación..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              aria-label="Limpiar búsqueda"
              className="focus-field-inset text-secondary hover:text-primary absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1"
              type="button"
              onClick={() => setSearchQuery('')}
            >
              <IoCloseOutline className="h-4 w-4" />
            </button>
          )}
        </div>

        <FilterSliceBar
          activeVariant="gradient"
          ariaLabel="Filtros de desincorporados"
          datePicker={{
            mode: 'month',
            value: selectedMonth,
            onChange: setSelectedMonth,
            placeholder: 'Mes baja',
            ariaLabel: 'Filtrar por mes de desincorporación',
          }}
          groups={[
            {
              id: 'all',
              value: reasonFilter === 'ALL' ? 'ALL' : '',
              onChange: () => {
                setSearchQuery('')
                setReasonFilter('ALL')
                setSelectedMonth(undefined)
              },
              options: [{ id: 'ALL', label: 'Todos' }],
            },
            {
              id: 'reason',
              allowDeselect: true,
              value: reasonFilter === 'ALL' ? '' : reasonFilter,
              onChange: (val) => setReasonFilter(val ? (val as DecommissionReason) : 'ALL'),
              options: DECOMMISSION_REASON_OPTIONS.map((r) => ({
                id: r.value,
                label: REASON_FILTER_LABELS[r.value],
              })),
            },
          ]}
          rounded="lg"
        />
      </div>

      {filteredBirds.length === 0 ? (
        <div className="bg-surface/50 border-input-outline flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-16 text-center">
          <IoArchiveOutline className="text-secondary/35 mb-3 h-10 w-10" />
          <h3 className="text-primary text-base font-semibold">Sin registros en el archivo</h3>
          <p className="text-secondary mt-1 max-w-sm text-xs">
            {birds.length === 0
              ? 'Actualmente no tienes ejemplares desincorporados.'
              : 'No hay ejemplares que coincidan con el filtro seleccionado.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredBirds.map((bird) => {
            const primary = getPrimaryCode(bird)

            return (
              <Card key={bird.id} className="flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <Link
                    className="focus-ring flex min-w-0 items-center gap-3 rounded"
                    href={`/ejemplares/${bird.id}`}
                  >
                    <BirdPixelAvatar
                      plumage={bird.plumage}
                      sex={bird.sex}
                      size="md"
                      status={bird.status}
                    />
                    <div className="min-w-0">
                      <p className="text-primary truncate text-sm font-bold hover:underline">
                        {bird.name || `${primary.label} ${primary.value}`}
                      </p>
                      <p className="text-secondary text-xs">
                        {SEX_LABELS[bird.sex]} · {PLUMAGE_SHORT_LABELS[bird.plumage]}
                        {bird.bloodline ? ` · ${bird.bloodline}` : ''}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5 font-mono text-[10px]">
                        {bird.lockNumber && (
                          <Badge size="sm" variant="secondary">
                            C: {bird.lockNumber}
                          </Badge>
                        )}
                        {bird.plateNumber && (
                          <Badge size="sm" variant="outline">
                            P: {bird.plateNumber}
                          </Badge>
                        )}
                        {bird.markNumber && (
                          <Badge size="sm" variant="outline">
                            M: {bird.markNumber}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Link>

                  <BirdStatusBadge
                    showReason
                    reason={bird.decommissionReason}
                    status={bird.status}
                  />
                </div>

                <div className="bg-surface/70 border-input-outline/60 rounded-xl border p-3">
                  <p className="text-label text-[10px] font-bold tracking-wider uppercase">
                    Circunstancias · {formatShortDate(bird.decommissionedAt)}
                  </p>
                  <p className="text-secondary mt-1 text-xs leading-relaxed whitespace-pre-line">
                    {bird.decommissionNotes || 'Sin observación registrada.'}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <Link
                    className="focus-ring text-action hover:text-action-hover rounded text-xs font-semibold"
                    href={`/ejemplares/${bird.id}`}
                  >
                    Ver ficha y {bird.offspringCount} {bird.offspringCount === 1 ? 'hijo' : 'hijos'}{' '}
                    →
                  </Link>

                  <Button
                    className="gap-1.5"
                    isLoading={reactivatingId === bird.id}
                    size="sm"
                    variant="ghost"
                    onClick={() => handleReactivate(bird.id)}
                  >
                    <IoRefreshOutline className="h-3.5 w-3.5" />
                    <span>Reactivar</span>
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
