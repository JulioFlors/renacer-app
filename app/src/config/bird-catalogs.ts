import type { BirdSex, BirdStatus, DecommissionReason, PlumageType } from '@package/database/enums'

export interface PlumageMeta {
  value: PlumageType
  label: string
  shortLabel: string
  description: string
  swatch: string
}

export const PLUMAGE_OPTIONS: PlumageMeta[] = [
  {
    value: 'COLORADO',
    label: 'Colorado / Zambo',
    shortLabel: 'Colorado',
    description: 'Tonos rojizos y cobrizos con golilla dorada.',
    swatch: '#a64424',
  },
  {
    value: 'GIRO',
    label: 'Giro / Blanco',
    shortLabel: 'Giro',
    description: 'Plumaje claro plateado o crema con detalles oscuros.',
    swatch: '#d7d5cc',
  },
  {
    value: 'NEGRO_CENIZO',
    label: 'Negro / Cenizo',
    shortLabel: 'Negro / Cenizo',
    description: 'Base pizarra oscura con reflejos acero.',
    swatch: '#3a424d',
  },
  {
    value: 'PINTO_GALLINO',
    label: 'Pinto / Gallino',
    shortLabel: 'Pinto',
    description: 'Patrón moteado de alto contraste.',
    swatch: '#7b5b43',
  },
  {
    value: 'JABAO',
    label: 'Jabao / Canaguey',
    shortLabel: 'Jabao',
    description: 'Barrado ocre dorado y marrón oscuro.',
    swatch: '#b8883b',
  },
]

export const PLUMAGE_LABELS: Record<PlumageType, string> = {
  COLORADO: 'Colorado / Zambo',
  GIRO: 'Giro / Blanco',
  NEGRO_CENIZO: 'Negro / Cenizo',
  PINTO_GALLINO: 'Pinto / Gallino',
  JABAO: 'Jabao / Canaguey',
}

export const PLUMAGE_SHORT_LABELS: Record<PlumageType, string> = {
  COLORADO: 'Colorado',
  GIRO: 'Giro',
  NEGRO_CENIZO: 'Negro / Cenizo',
  PINTO_GALLINO: 'Pinto',
  JABAO: 'Jabao',
}

export const SEX_LABELS: Record<BirdSex, string> = {
  MALE: 'Macho',
  FEMALE: 'Hembra',
}

export const STATUS_LABELS: Record<BirdStatus, string> = {
  ACTIVE: 'Activo',
  DECOMMISSIONED: 'Desincorporado',
}

export interface DecommissionReasonMeta {
  value: DecommissionReason
  label: string
  category: 'mortality' | 'exit'
}

export const DECOMMISSION_REASON_OPTIONS: DecommissionReasonMeta[] = [
  { value: 'DIED_IN_FIGHT', label: 'Fallecido en pelea', category: 'mortality' },
  { value: 'DIED_ILLNESS', label: 'Fallecido por enfermedad', category: 'mortality' },
  { value: 'DIED_ACCIDENT', label: 'Fallecido por accidente / depredador', category: 'mortality' },
  { value: 'DIED_NATURAL', label: 'Muerte natural', category: 'mortality' },
  { value: 'SOLD', label: 'Vendido', category: 'exit' },
  { value: 'GIFTED', label: 'Regalado / Cedido', category: 'exit' },
  { value: 'LOST_STOLEN', label: 'Extraviado / Robado', category: 'exit' },
  { value: 'OTHER', label: 'Otro motivo', category: 'exit' },
]

export const DECOMMISSION_REASON_LABELS: Record<DecommissionReason, string> = {
  DIED_IN_FIGHT: 'Fallecido en pelea',
  DIED_ILLNESS: 'Fallecido por enfermedad',
  DIED_ACCIDENT: 'Fallecido por accidente',
  DIED_NATURAL: 'Muerte natural',
  SOLD: 'Vendido',
  GIFTED: 'Regalado / Cedido',
  LOST_STOLEN: 'Extraviado / Robado',
  OTHER: 'Otro motivo',
}
