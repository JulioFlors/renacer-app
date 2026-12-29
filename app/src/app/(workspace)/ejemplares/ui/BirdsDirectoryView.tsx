'use client'

import type { BirdSex, BirdStatus, PlumageType } from '@package/database/enums'
import type { BirdSummary } from '@/interfaces'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  IoAddOutline,
  IoArchiveOutline,
  IoCloseOutline,
  IoCreateOutline,
  IoEyeOutline,
  IoRefreshOutline,
} from 'react-icons/io5'

import {
  ActionMenu,
  Badge,
  BirdFormModal,
  BirdPixelAvatar,
  BirdStatusBadge,
  Button,
  DecommissionModal,
  FilterSliceBar,
  Heading,
  Input,
  SearchIcon,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components'
import { reactivateBird } from '@/actions'
import { PLUMAGE_OPTIONS, PLUMAGE_SHORT_LABELS, SEX_LABELS } from '@/config'
import { useToast } from '@/hooks'
import { formatShortDate, getPrimaryCode } from '@/lib'

interface BirdsDirectoryViewProps {
  initialBirds: BirdSummary[]
}

export function BirdsDirectoryView({ initialBirds }: BirdsDirectoryViewProps) {
  const router = useRouter()
  const { success, error: toastError } = useToast()

  const [birds, setBirds] = useState<BirdSummary[]>(initialBirds)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<BirdStatus | 'ALL'>('ACTIVE')
  const [sexFilter, setSexFilter] = useState<BirdSex | ''>('')
  const [plumageFilter, setPlumageFilter] = useState<PlumageType | ''>('')
  const [selectedMonth, setSelectedMonth] = useState<string | undefined>(undefined)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingBird, setEditingBird] = useState<BirdSummary | null>(null)
  const [decommissioningBird, setDecommissioningBird] = useState<BirdSummary | null>(null)

  const filteredBirds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    return birds.filter((bird) => {
      if (statusFilter !== 'ALL' && bird.status !== statusFilter) return false
      if (sexFilter && bird.sex !== sexFilter) return false
      if (plumageFilter && bird.plumage !== plumageFilter) return false
      if (selectedMonth && bird.recordDate.slice(0, 7) !== selectedMonth) return false

      if (!q) return true

      const searchable = [
        bird.lockNumber,
        bird.plateNumber,
        bird.markNumber,
        bird.name,
        bird.bloodline,
        bird.plumageDetail,
        bird.notes,
        bird.decommissionNotes,
        bird.father?.lockNumber,
        bird.father?.plateNumber,
        bird.father?.markNumber,
        bird.father?.name,
        bird.mother?.lockNumber,
        bird.mother?.plateNumber,
        bird.mother?.markNumber,
        bird.mother?.name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return searchable.includes(q)
    })
  }, [birds, searchQuery, statusFilter, sexFilter, plumageFilter, selectedMonth])

  const upsertBirdInState = (saved: BirdSummary) => {
    setBirds((prev) => {
      const exists = prev.some((b) => b.id === saved.id)

      if (exists) {
        return prev.map((b) => (b.id === saved.id ? saved : b))
      }

      return [saved, ...prev]
    })
    router.refresh()
  }

  const handleReactivate = async (bird: BirdSummary) => {
    const res = await reactivateBird(bird.id)

    if (!res.ok || !res.data) {
      toastError(res.message || 'No se pudo reactivar el ejemplar.')

      return
    }

    success(res.message || 'Ejemplar reactivado.')
    upsertBirdInState(res.data)
  }

  const buildMenuItems = (bird: BirdSummary) => {
    const items = [
      {
        label: 'Ver ficha y árbol',
        icon: <IoEyeOutline />,
        onClick: () => router.push(`/ejemplares/${bird.id}`),
      },
      {
        label: 'Editar',
        icon: <IoCreateOutline />,
        onClick: () => {
          setEditingBird(bird)
          setIsFormOpen(true)
        },
      },
    ]

    if (bird.status === 'ACTIVE') {
      items.push({
        label: 'Desincorporar',
        icon: <IoArchiveOutline />,
        onClick: () => setDecommissioningBird(bird),
      })
    } else {
      items.push({
        label: 'Reactivar',
        icon: <IoRefreshOutline />,
        onClick: () => {
          void handleReactivate(bird)
        },
      })
    }

    return items
  }

  const activeCount = useMemo(() => birds.filter((b) => b.status === 'ACTIVE').length, [birds])

  return (
    <div className="fade-in flex flex-col gap-6">
      <Heading
        action={
          <Button
            className="tds-sm:w-auto w-full gap-2"
            size="sm"
            variant="primary"
            onClick={() => {
              setEditingBird(null)
              setIsFormOpen(true)
            }}
          >
            <IoAddOutline className="h-4 w-4" />
            <span>Registrar ejemplar</span>
          </Button>
        }
        description={`Mostrando ${filteredBirds.length} de ${birds.length} registros (${activeCount} activos). Busca por candado, placa, marcaje, nombre, línea o padres.`}
        title="Directorio de Ejemplares"
      />

      {/* Buscador + barra unificada FilterSliceBar estilo PristinoPlant */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <SearchIcon className="text-secondary pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2" />
          <Input
            aria-label="Buscar ejemplares"
            className="pr-9 pl-10"
            placeholder="Buscar por candado, placa, marcaje, nombre, línea o padre/madre..."
            type="text"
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
          ariaLabel="Filtros de ejemplares"
          datePicker={{
            mode: 'month',
            value: selectedMonth,
            onChange: setSelectedMonth,
            placeholder: 'Mes',
            ariaLabel: 'Filtrar por mes de registro',
          }}
          groups={[
            {
              id: 'all',
              value: statusFilter === 'ALL' ? 'ALL' : '',
              onChange: () => {
                setSearchQuery('')
                setStatusFilter('ALL')
                setSexFilter('')
                setPlumageFilter('')
                setSelectedMonth(undefined)
              },
              options: [{ id: 'ALL', label: 'Todos' }],
            },
            {
              id: 'status',
              allowDeselect: true,
              value: statusFilter === 'ALL' ? '' : statusFilter,
              onChange: (val) => setStatusFilter(val ? (val as BirdStatus) : 'ALL'),
              options: [
                { id: 'ACTIVE', label: 'Activos' },
                { id: 'DECOMMISSIONED', label: 'Desincorporados' },
              ],
            },
            {
              id: 'sex',
              allowDeselect: true,
              value: sexFilter,
              onChange: (val) => setSexFilter(val as BirdSex | ''),
              options: [
                { id: 'MALE', label: 'Machos' },
                { id: 'FEMALE', label: 'Hembras' },
              ],
            },
            {
              id: 'plumage',
              allowDeselect: true,
              value: plumageFilter,
              onChange: (val) => setPlumageFilter(val as PlumageType | ''),
              options: PLUMAGE_OPTIONS.map((p) => ({
                id: p.value,
                label: p.shortLabel,
              })),
            },
          ]}
          rounded="lg"
        />
      </div>

      {/* Estado vacío */}
      {filteredBirds.length === 0 ? (
        <div className="bg-surface/50 border-input-outline flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-16 text-center">
          <SearchIcon className="text-secondary/35 mb-3 h-10 w-10" />
          <h3 className="text-primary text-base font-semibold">No se encontraron ejemplares</h3>
          <p className="text-secondary mt-1 max-w-sm text-xs">
            {birds.length === 0
              ? 'Aún no has registrado aves en Finca Renacer. Comienza creando la primera ficha.'
              : 'Prueba cambiando el término de búsqueda o los filtros de estatus y sexo.'}
          </p>
          {birds.length === 0 && (
            <Button
              className="mt-5 gap-2"
              size="sm"
              variant="primary"
              onClick={() => {
                setEditingBird(null)
                setIsFormOpen(true)
              }}
            >
              <IoAddOutline className="h-4 w-4" />
              <span>Registrar primer ejemplar</span>
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Vista móvil: Tarjetas limpias */}
          <div className="flex flex-col gap-3 md:hidden">
            {filteredBirds.map((bird) => {
              const primary = getPrimaryCode(bird)

              return (
                <div
                  key={bird.id}
                  className="bg-canvas border-input-outline hover:border-action/40 flex items-start gap-3 rounded-2xl border p-3.5 shadow-xs transition-colors"
                >
                  <Link
                    className="focus-ring-tight shrink-0 rounded-lg"
                    href={`/ejemplares/${bird.id}`}
                  >
                    <BirdPixelAvatar
                      plumage={bird.plumage}
                      sex={bird.sex}
                      size="md"
                      status={bird.status}
                    />
                  </Link>

                  <Link
                    className="focus-ring-tight min-w-0 flex-1 rounded-lg"
                    href={`/ejemplares/${bird.id}`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-primary truncate text-sm font-bold">
                        {bird.name ? bird.name : `${primary.label} ${primary.value}`}
                      </span>
                      <BirdStatusBadge status={bird.status} />
                    </div>

                    <p className="text-secondary mt-0.5 text-xs">
                      {[
                        bird.lockNumber ? `C: ${bird.lockNumber}` : null,
                        bird.plateNumber ? `P: ${bird.plateNumber}` : null,
                        bird.markNumber ? `M: ${bird.markNumber}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>

                    <p className="text-secondary/80 mt-1 text-[11px]">
                      {SEX_LABELS[bird.sex]} · {PLUMAGE_SHORT_LABELS[bird.plumage]}
                      {bird.bloodline ? ` · ${bird.bloodline}` : ''} ·{' '}
                      {formatShortDate(bird.recordDate)}
                    </p>
                  </Link>

                  <ActionMenu hoverOnly={false} items={buildMenuItems(bird)} />
                </div>
              )
            })}
          </div>

          {/* Vista desktop: Tabla estructurada */}
          <div className="bg-canvas border-input-outline hidden overflow-hidden rounded-2xl border shadow-xs md:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Ejemplar</TableHead>
                  <TableHead>Identificadores</TableHead>
                  <TableHead>Progenitores</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Estatus</TableHead>
                  <TableHead className="w-16 text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBirds.map((bird) => {
                  const primary = getPrimaryCode(bird)

                  return (
                    <TableRow key={bird.id} className="group">
                      <TableCell>
                        <Link
                          className="focus-ring-tight flex items-center gap-3 rounded-lg"
                          href={`/ejemplares/${bird.id}`}
                        >
                          <BirdPixelAvatar
                            plumage={bird.plumage}
                            sex={bird.sex}
                            size="sm"
                            status={bird.status}
                          />
                          <div className="min-w-0">
                            <p className="text-primary group-hover:text-action truncate text-sm font-bold transition-colors">
                              {bird.name ? bird.name : `${primary.label} ${primary.value}`}
                            </p>
                            <p className="text-secondary text-xs">
                              {SEX_LABELS[bird.sex]} · {PLUMAGE_SHORT_LABELS[bird.plumage]}
                              {bird.bloodline ? ` · ${bird.bloodline}` : ''}
                            </p>
                          </div>
                        </Link>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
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
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-0.5 text-xs">
                          <span className="text-secondary">
                            <span className="text-label font-semibold">P: </span>
                            {bird.father ? (
                              <Link
                                className="focus-ring-tight hover:text-action rounded-xs underline-offset-2 hover:underline"
                                href={`/ejemplares/${bird.father.id}`}
                              >
                                {bird.father.name || getPrimaryCode(bird.father).value}
                              </Link>
                            ) : (
                              '—'
                            )}
                          </span>
                          <span className="text-secondary">
                            <span className="text-label font-semibold">M: </span>
                            {bird.mother ? (
                              <Link
                                className="focus-ring-tight hover:text-action rounded-xs underline-offset-2 hover:underline"
                                href={`/ejemplares/${bird.mother.id}`}
                              >
                                {bird.mother.name || getPrimaryCode(bird.mother).value}
                              </Link>
                            ) : (
                              '—'
                            )}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="text-secondary whitespace-nowrap text-xs">
                        {formatShortDate(bird.recordDate)}
                      </TableCell>

                      <TableCell>
                        <BirdStatusBadge
                          showReason
                          reason={bird.decommissionReason}
                          status={bird.status}
                        />
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="flex justify-end">
                          <ActionMenu hoverOnly={false} items={buildMenuItems(bird)} />
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      <BirdFormModal
        initialBird={editingBird}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false)
          setEditingBird(null)
        }}
        onSuccess={upsertBirdInState}
      />

      <DecommissionModal
        bird={decommissioningBird}
        isOpen={Boolean(decommissioningBird)}
        onClose={() => setDecommissioningBird(null)}
        onSuccess={upsertBirdInState}
      />
    </div>
  )
}
