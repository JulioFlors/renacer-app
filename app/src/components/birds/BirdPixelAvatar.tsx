import type { BirdSex, BirdStatus, PlumageType } from '@package/database/enums'

import clsx from 'clsx'

import { BirdPixelSprite, PLUMAGE_PALETTES } from './BirdPixelSprite'

import { PLUMAGE_SHORT_LABELS, SEX_LABELS } from '@/config'

const SIZE_MAP = {
  xs: 'h-9 w-9 rounded-lg',
  sm: 'h-11 w-11 rounded-xl',
  md: 'h-14 w-14 rounded-xl',
  lg: 'h-20 w-20 rounded-2xl',
  xl: 'h-28 w-28 rounded-2xl',
} as const

interface BirdPixelAvatarProps {
  sex: BirdSex
  plumage: PlumageType
  status?: BirdStatus
  size?: keyof typeof SIZE_MAP
  className?: string
  showDecommissionedDot?: boolean
}

/**
 * Contenedor visual de avatar pixel art (2 siluetas × 7 arquetipos de plumaje).
 */
export function BirdPixelAvatar({
  sex,
  plumage,
  status = 'ACTIVE',
  size = 'md',
  className,
  showDecommissionedDot = true,
}: BirdPixelAvatarProps) {
  const palette = PLUMAGE_PALETTES[plumage]
  const isDecommissioned = status === 'DECOMMISSIONED'
  const label = `${SEX_LABELS[sex]} · ${PLUMAGE_SHORT_LABELS[plumage]}${isDecommissioned ? ' (Desincorporado)' : ''}`

  return (
    <div
      aria-label={label}
      className={clsx(
        'border-input-outline/70 relative flex shrink-0 items-center justify-center overflow-hidden border shadow-xs',
        SIZE_MAP[size],
        className,
      )}
      role="img"
      style={{ backgroundColor: palette.bgLight }}
      title={label}
    >
      {/* Capa sutil de fondo oscuro cuando .dark está activo */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden dark:block"
        style={{ backgroundColor: palette.bgDark }}
      />

      <BirdPixelSprite
        className={clsx(
          'relative z-10 h-[88%] w-[88%] transition-opacity duration-200',
          isDecommissioned && 'opacity-70 grayscale-[70%]',
        )}
        plumage={plumage}
        pose="idle"
        sex={sex}
      />

      {isDecommissioned && showDecommissionedDot && (
        <span
          aria-hidden="true"
          className="absolute right-1 bottom-1 z-20 h-2.5 w-2.5 rounded-full border border-white bg-amber-500 shadow-xs dark:border-zinc-900"
        />
      )}
    </div>
  )
}
