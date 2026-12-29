'use client'

import type { BirdDetail, BirdParentBrief, BirdSummary } from '@/interfaces'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  IoArchiveOutline,
  IoArrowBackOutline,
  IoCreateOutline,
  IoRefreshOutline,
  IoTrashOutline,
} from 'react-icons/io5'

import {
  Badge,
  BirdFormModal,
  BirdPixelAvatar,
  BirdStatusBadge,
  Button,
  Card,
  DecommissionModal,
  Modal,
  PedigreeTree,
} from '@/components'
import { deleteBirdIfSafe, reactivateBird } from '@/actions'
import {
  DECOMMISSION_REASON_LABELS,
  PLUMAGE_LABELS,
  PLUMAGE_SHORT_LABELS,
  SEX_LABELS,
} from '@/config'
import { useToast } from '@/hooks'
import { formatShortDate, getPrimaryCode } from '@/lib'

interface BirdDetailViewProps {
  bird: BirdDetail
}

function RelativeListSection({
  title,
  emptyText,
  items,
}: {
  title: string
  emptyText: string
  items: BirdParentBrief[]
}) {
  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-primary text-sm font-bold">{title}</h3>
        <Badge size="sm" variant="secondary">
          {items.length}
        </Badge>
      </div>

      {items.length === 0 ? (
        <p className="text-secondary/75 text-xs">{emptyText}</p>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const code = getPrimaryCode(item)

            return (
              <Link
                key={item.id}
                className="focus-ring border-input-outline bg-surface/50 hover:border-action/50 hover:bg-hover-overlay/50 flex items-center gap-3 rounded-xl border p-3 transition-colors duration-200"
                href={`/ejemplares/${item.id}`}
              >
                <BirdPixelAvatar
                  plumage={item.plumage}
                  sex={item.sex}
                  size="sm"
                  status={item.status}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-primary truncate text-xs font-bold">
                      {item.name || `${code.label} ${code.value}`}
                    </p>
                    <BirdStatusBadge status={item.status} />
                  </div>
                  <p className="text-secondary truncate text-[11px]">
                    {item.name ? `${code.label} ${code.value} · ` : ''}
                    {SEX_LABELS[item.sex]} · {PLUMAGE_SHORT_LABELS[item.plumage]}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </Card>
  )
}

export function BirdDetailView({ bird }: BirdDetailViewProps) {
  const router = useRouter()
  const { success, error: toastError } = useToast()

  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDecommissionOpen, setIsDecommissionOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isWorking, setIsWorking] = useState(false)

  const primary = getPrimaryCode(bird)

  const birdSummary: BirdSummary = {
    id: bird.id,
    lockNumber: bird.lockNumber,
    plateNumber: bird.plateNumber,
    markNumber: bird.markNumber,
    sex: bird.sex,
    name: bird.name,
    plumage: bird.plumage,
    plumageDetail: bird.plumageDetail,
    bloodline: bird.bloodline,
    weightGrams: bird.weightGrams,
    recordDate: bird.recordDate,
    notes: bird.notes,
    status: bird.status,
    decommissionReason: bird.decommissionReason,
    decommissionedAt: bird.decommissionedAt,
    decommissionNotes: bird.decommissionNotes,
    fatherId: bird.fatherId,
    motherId: bird.motherId,
    father: bird.father,
    mother: bird.mother,
    offspringCount: bird.offspringCount,
    createdAt: bird.createdAt,
    updatedAt: bird.updatedAt,
  }

  const handleReactivate = async () => {
    setIsWorking(true)
    try {
      const res = await reactivateBird(bird.id)

      if (!res.ok) {
        toastError(res.message || 'No se pudo reactivar.')

        return
      }

      success(res.message || 'Ejemplar reactivado.')
      router.refresh()
    } finally {
      setIsWorking(false)
    }
  }

  const handleDeleteSafe = async () => {
    setIsWorking(true)
    try {
      const res = await deleteBirdIfSafe(bird.id)

      if (!res.ok) {
        toastError(res.message || 'No se pudo eliminar.')

        return
      }

      success(res.message || 'Registro eliminado.')
      router.push('/ejemplares')
      router.refresh()
    } finally {
      setIsWorking(false)
    }
  }

  const halfSiblingsCount = bird.halfSiblingsPaternal.length + bird.halfSiblingsMaternal.length

  return (
    <div className="fade-in flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          className="focus-ring text-secondary hover:text-primary inline-flex items-center gap-1.5 rounded text-sm font-semibold transition-colors"
          href="/ejemplares"
        >
          <IoArrowBackOutline className="h-4 w-4" />
          <span>Volver al directorio</span>
        </Link>
      </div>

      {/* Cabecera de la ficha */}
      <Card className="p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <BirdPixelAvatar plumage={bird.plumage} sex={bird.sex} size="xl" status={bird.status} />

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-primary text-2xl font-bold tracking-tight sm:text-3xl">
                  {bird.name || `${primary.label} ${primary.value}`}
                </h1>
                <BirdStatusBadge
                  showReason
                  reason={bird.decommissionReason}
                  size="default"
                  status={bird.status}
                />
              </div>

              <div className="flex flex-wrap gap-2 font-mono text-xs">
                {bird.lockNumber && (
                  <Badge size="sm" variant="secondary">
                    Candado: {bird.lockNumber}
                  </Badge>
                )}
                {bird.plateNumber && (
                  <Badge size="sm" variant="outline">
                    Placa: {bird.plateNumber}
                  </Badge>
                )}
                {bird.markNumber && (
                  <Badge size="sm" variant="outline">
                    Marcaje: {bird.markNumber}
                  </Badge>
                )}
              </div>

              <p className="text-secondary text-sm">
                {SEX_LABELS[bird.sex]} · {PLUMAGE_LABELS[bird.plumage]}
                {bird.bloodline ? ` · ${bird.bloodline}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              className="gap-1.5"
              size="sm"
              variant="secondary"
              onClick={() => setIsEditOpen(true)}
            >
              <IoCreateOutline className="h-4 w-4" />
              <span>Editar</span>
            </Button>

            {bird.status === 'ACTIVE' ? (
              <Button
                className="gap-1.5"
                size="sm"
                variant="destructive"
                onClick={() => setIsDecommissionOpen(true)}
              >
                <IoArchiveOutline className="h-4 w-4" />
                <span>Desincorporar</span>
              </Button>
            ) : (
              <Button
                className="gap-1.5"
                isLoading={isWorking}
                size="sm"
                variant="primary"
                onClick={handleReactivate}
              >
                <IoRefreshOutline className="h-4 w-4" />
                <span>Reactivar</span>
              </Button>
            )}
          </div>
        </div>

        {/* Banner de baja histórica */}
        {bird.status === 'DECOMMISSIONED' && (
          <div className="mt-5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4">
            <p className="text-xs font-bold tracking-wider text-amber-700 uppercase dark:text-amber-300">
              Registro desincorporado (conservado para genealogía)
            </p>
            <p className="text-primary mt-1.5 text-sm font-semibold">
              {bird.decommissionReason
                ? DECOMMISSION_REASON_LABELS[bird.decommissionReason]
                : 'Desincorporado'}{' '}
              · {formatShortDate(bird.decommissionedAt)}
            </p>
            {bird.decommissionNotes && (
              <p className="text-secondary mt-1 text-sm leading-relaxed">
                {bird.decommissionNotes}
              </p>
            )}
          </div>
        )}

        {/* Grid de datos de ficha */}
        <div className="border-input-outline/60 mt-6 grid grid-cols-2 gap-4 border-t pt-5 sm:grid-cols-4">
          <div>
            <p className="text-label text-[11px] font-semibold tracking-wider uppercase">Fecha</p>
            <p className="text-primary mt-1 text-sm font-semibold">
              {formatShortDate(bird.recordDate)}
            </p>
          </div>
          <div>
            <p className="text-label text-[11px] font-semibold tracking-wider uppercase">Plumaje</p>
            <p className="text-primary mt-1 text-sm font-semibold">
              {PLUMAGE_LABELS[bird.plumage]}
            </p>
            {bird.plumageDetail && <p className="text-secondary text-xs">{bird.plumageDetail}</p>}
          </div>
          <div>
            <p className="text-label text-[11px] font-semibold tracking-wider uppercase">
              Línea / Raza
            </p>
            <p className="text-primary mt-1 text-sm font-semibold">{bird.bloodline || '—'}</p>
          </div>
          <div>
            <p className="text-label text-[11px] font-semibold tracking-wider uppercase">Peso</p>
            <p className="text-primary mt-1 text-sm font-semibold">
              {bird.weightGrams ? `${bird.weightGrams} g` : '—'}
            </p>
          </div>
        </div>

        <div className="border-input-outline/60 mt-5 border-t pt-4">
          <p className="text-label text-[11px] font-semibold tracking-wider uppercase">
            Observación general
          </p>
          <p className="text-secondary mt-1.5 text-sm leading-relaxed whitespace-pre-line">
            {bird.notes || 'Sin observaciones registradas.'}
          </p>
        </div>

        {/* Eliminación segura solo si no tiene descendencia */}
        {bird.offspringCount === 0 && (
          <div className="border-input-outline/60 mt-5 flex justify-end border-t pt-4">
            <button
              className="focus-ring text-secondary inline-flex cursor-pointer items-center gap-1.5 rounded text-xs font-medium transition-colors hover:text-red-500"
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
            >
              <IoTrashOutline className="h-3.5 w-3.5" />
              <span>Eliminar registro cargado por error (sin hijos)</span>
            </button>
          </div>
        )}
      </Card>

      {/* Genealogía interactiva */}
      <section className="flex flex-col gap-4">
        <h2 className="text-primary text-lg font-bold tracking-tight">Genealogía y parentesco</h2>

        <PedigreeTree bird={bird} />

        <RelativeListSection
          emptyText="No hay descendencia registrada para este ejemplar todavía."
          items={bird.offspring}
          title="Descendencia (Hijos)"
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <RelativeListSection
            emptyText="Sin hermanos completos registrados (mismo padre y madre)."
            items={bird.fullSiblings}
            title="Hermanos completos"
          />

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-primary text-sm font-bold">Medios hermanos</h3>
              <Badge size="sm" variant="secondary">
                {halfSiblingsCount}
              </Badge>
            </div>

            {halfSiblingsCount === 0 ? (
              <p className="text-secondary/75 text-xs">
                Sin medios hermanos paternos ni maternos registrados.
              </p>
            ) : (
              <div className="flex flex-col gap-4">
                {bird.halfSiblingsPaternal.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <p className="text-label text-[11px] font-bold tracking-wider uppercase">
                      Por padre ({bird.halfSiblingsPaternal.length})
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {bird.halfSiblingsPaternal.map((item) => {
                        const code = getPrimaryCode(item)

                        return (
                          <Link
                            key={item.id}
                            className="focus-ring border-input-outline bg-surface/50 hover:border-action/50 flex items-center gap-3 rounded-xl border p-2.5 transition-colors duration-200"
                            href={`/ejemplares/${item.id}`}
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
                                {SEX_LABELS[item.sex]} · {PLUMAGE_SHORT_LABELS[item.plumage]}
                              </p>
                            </div>
                            <BirdStatusBadge status={item.status} />
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )}

                {bird.halfSiblingsMaternal.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <p className="text-label text-[11px] font-bold tracking-wider uppercase">
                      Por madre ({bird.halfSiblingsMaternal.length})
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {bird.halfSiblingsMaternal.map((item) => {
                        const code = getPrimaryCode(item)

                        return (
                          <Link
                            key={item.id}
                            className="focus-ring border-input-outline bg-surface/50 hover:border-action/50 flex items-center gap-3 rounded-xl border p-2.5 transition-colors duration-200"
                            href={`/ejemplares/${item.id}`}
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
                                {SEX_LABELS[item.sex]} · {PLUMAGE_SHORT_LABELS[item.plumage]}
                              </p>
                            </div>
                            <BirdStatusBadge status={item.status} />
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </section>

      <BirdFormModal
        initialBird={birdSummary}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSuccess={() => router.refresh()}
      />

      <DecommissionModal
        bird={birdSummary}
        isOpen={isDecommissionOpen}
        onClose={() => setIsDecommissionOpen(false)}
        onSuccess={() => router.refresh()}
      />

      <Modal
        footer={
          <>
            <Button
              disabled={isWorking}
              variant="ghost"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button isLoading={isWorking} variant="destructive" onClick={handleDeleteSafe}>
              Eliminar definitivamente
            </Button>
          </>
        }
        isOpen={isDeleteModalOpen}
        size="sm"
        title="Eliminar registro sin descendencia"
        onClose={() => setIsDeleteModalOpen(false)}
      >
        <p className="text-secondary text-sm leading-relaxed">
          Solo usa esta opción si cargaste este ejemplar por error. Si el ave murió, fue vendida o
          salió de la finca, utiliza <strong className="text-primary">Desincorporar</strong> para
          conservar su historial.
        </p>
      </Modal>
    </div>
  )
}
