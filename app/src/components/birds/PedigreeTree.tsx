import type { BirdDetail, BirdParentBrief } from '@/interfaces'

import Link from 'next/link'
import clsx from 'clsx'

import { BirdPixelAvatar } from './BirdPixelAvatar'
import { BirdStatusBadge } from './BirdStatusBadge'

import { PLUMAGE_SHORT_LABELS, SEX_LABELS } from '@/config'
import { getPrimaryCode } from '@/lib'

interface PedigreeSlotProps {
  bird: BirdParentBrief | null
  relationLabel: string
  highlighted?: boolean
  compact?: boolean
}

function PedigreeSlot({
  bird,
  relationLabel,
  highlighted = false,
  compact = false,
}: PedigreeSlotProps) {
  if (!bird) {
    return (
      <div
        className={clsx(
          'border-input-outline/70 bg-surface/40 flex items-center gap-3 rounded-xl border border-dashed',
          compact ? 'px-3 py-2.5' : 'p-3.5',
        )}
      >
        <div
          className={clsx(
            'bg-hover-overlay/60 text-secondary/60 flex shrink-0 items-center justify-center rounded-lg text-xs font-bold',
            compact ? 'h-9 w-9' : 'h-11 w-11',
          )}
        >
          ?
        </div>
        <div className="min-w-0">
          <p className="text-label text-[10px] font-bold tracking-wider uppercase">
            {relationLabel}
          </p>
          <p className="text-secondary/70 truncate text-xs font-medium">Sin registrar</p>
        </div>
      </div>
    )
  }

  const primary = getPrimaryCode(bird)

  const content = (
    <>
      <BirdPixelAvatar
        plumage={bird.plumage}
        sex={bird.sex}
        size={compact ? 'xs' : 'sm'}
        status={bird.status}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-label text-[10px] font-bold tracking-wider uppercase">
            {relationLabel}
          </p>
          <BirdStatusBadge status={bird.status} />
        </div>
        <p className="text-primary mt-0.5 truncate text-xs font-bold">
          {bird.name ? `${bird.name}` : `${primary.label} ${primary.value}`}
        </p>
        <p className="text-secondary truncate text-[11px]">
          {bird.name ? `${primary.label} ${primary.value} · ` : ''}
          {PLUMAGE_SHORT_LABELS[bird.plumage]} · {SEX_LABELS[bird.sex]}
        </p>
      </div>
    </>
  )

  if (highlighted) {
    return (
      <div className="border-action bg-action/5 flex items-center gap-3 rounded-xl border-2 p-3.5 shadow-xs">
        {content}
      </div>
    )
  }

  return (
    <Link
      className={clsx(
        'focus-ring border-input-outline bg-canvas hover:border-action/50 hover:bg-hover-overlay/40 flex items-center gap-3 rounded-xl border transition-colors duration-200',
        compact ? 'px-3 py-2.5' : 'p-3.5',
      )}
      href={`/ejemplares/${bird.id}`}
    >
      {content}
    </Link>
  )
}

interface PedigreeTreeProps {
  bird: BirdDetail
}

/**
 * Árbol genealógico ascendente (2 generaciones: Padres y Abuelos paternos/maternos).
 * Todos los nodos son navegables con clic hacia su ficha completa.
 */
export function PedigreeTree({ bird }: PedigreeTreeProps) {
  const selfBrief: BirdParentBrief = {
    id: bird.id,
    lockNumber: bird.lockNumber,
    plateNumber: bird.plateNumber,
    markNumber: bird.markNumber,
    name: bird.name,
    sex: bird.sex,
    plumage: bird.plumage,
    bloodline: bird.bloodline,
    status: bird.status,
  }

  return (
    <div className="bg-surface/60 border-input-outline rounded-2xl border p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-primary text-sm font-bold">Árbol ascendente</h3>
          <p className="text-secondary text-xs">
            Toca cualquier ejemplar para abrir su ficha y genealogía.
          </p>
        </div>
      </div>

      <div className="tds-lg:grid-cols-3 grid grid-cols-1 items-center gap-4">
        {/* Columna 1: Ejemplar actual */}
        <div className="flex flex-col gap-2">
          <span className="text-label tds-lg:block hidden text-[10px] font-bold tracking-wider uppercase">
            Ejemplar
          </span>
          <PedigreeSlot highlighted bird={selfBrief} relationLabel="Ejemplar" />
        </div>

        {/* Columna 2: Padres */}
        <div className="flex flex-col gap-3">
          <span className="text-label tds-lg:block hidden text-[10px] font-bold tracking-wider uppercase">
            Padres
          </span>
          <PedigreeSlot bird={bird.father} relationLabel="Padre" />
          <PedigreeSlot bird={bird.mother} relationLabel="Madre" />
        </div>

        {/* Columna 3: Abuelos */}
        <div className="flex flex-col gap-2">
          <span className="text-label tds-lg:block hidden text-[10px] font-bold tracking-wider uppercase">
            Abuelos
          </span>
          <div className="flex flex-col gap-2">
            <PedigreeSlot
              compact
              bird={bird.father?.father ?? null}
              relationLabel="Abuelo paterno"
            />
            <PedigreeSlot
              compact
              bird={bird.father?.mother ?? null}
              relationLabel="Abuela paterna"
            />
          </div>
          <div className="bg-input-outline/50 my-1 h-px" />
          <div className="flex flex-col gap-2">
            <PedigreeSlot
              compact
              bird={bird.mother?.father ?? null}
              relationLabel="Abuelo materno"
            />
            <PedigreeSlot
              compact
              bird={bird.mother?.mother ?? null}
              relationLabel="Abuela materna"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
