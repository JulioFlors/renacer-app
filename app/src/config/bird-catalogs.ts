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
    value: 'ZAMBO_COLORADO',
    label: 'Zambo Colorado',
    shortLabel: 'Zambo Colorado',
    description: 'Capa roja intensa con pecho y cola negro azabache; patas oscuras.',
    swatch: '#b82918',
  },
  {
    value: 'ZAMBO_NEGRO',
    label: 'Zambo Negro',
    shortLabel: 'Zambo Negro',
    description: 'Negro azabache uniforme con reflejos acero y verde escarabajo.',
    swatch: '#1e242e',
  },
  {
    value: 'JIRO',
    label: 'Jiro',
    shortLabel: 'Jiro',
    description: 'Golilla, lomo y espejo alar plateado claro sobre pecho y cola negros.',
    swatch: '#d7dae0',
  },
  {
    value: 'JABAO_CENIZO',
    label: 'Jabao Cenizo',
    shortLabel: 'Jabao Cenizo',
    description: 'Patrón barrado horizontal en gris plata y pizarra oscuro.',
    swatch: '#8b94a3',
  },
  {
    value: 'JABAO_DORADO',
    label: 'Jabao Dorado',
    shortLabel: 'Jabao Dorado',
    description: 'Patrón barrado horizontal en crema dorado y marrón ámbar.',
    swatch: '#d49e3b',
  },
  {
    value: 'MARANON',
    label: 'Marañón',
    shortLabel: 'Marañón',
    description: 'Manto caoba rojizo, golilla ámbar dorada, pecho canela claro y patas amarillas.',
    swatch: '#a84d24',
  },
  {
    value: 'PINTO',
    label: 'Pinto',
    shortLabel: 'Pinto',
    description: 'Base blanca con parches grandes irregulares negros y castaños; cola bicolor.',
    swatch: '#6b4c3b',
  },
]

export const PLUMAGE_LABELS: Record<PlumageType, string> = {
  ZAMBO_COLORADO: 'Zambo Colorado',
  ZAMBO_NEGRO: 'Zambo Negro',
  JIRO: 'Jiro',
  JABAO_CENIZO: 'Jabao Cenizo',
  JABAO_DORADO: 'Jabao Dorado',
  MARANON: 'Marañón',
  PINTO: 'Pinto',
}

export const PLUMAGE_SHORT_LABELS: Record<PlumageType, string> = {
  ZAMBO_COLORADO: 'Zambo Colorado',
  ZAMBO_NEGRO: 'Zambo Negro',
  JIRO: 'Jiro',
  JABAO_CENIZO: 'Jabao Cenizo',
  JABAO_DORADO: 'Jabao Dorado',
  MARANON: 'Marañón',
  PINTO: 'Pinto',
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
