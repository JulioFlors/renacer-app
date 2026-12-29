import type { BirdSex, BirdStatus, DecommissionReason, PlumageType } from '@package/database/enums'

export interface BirdParentBrief {
  id: string
  lockNumber: string | null
  plateNumber: string | null
  markNumber: string | null
  name: string | null
  sex: BirdSex
  plumage: PlumageType
  bloodline: string | null
  status: BirdStatus
}

export interface BirdPedigreeNode extends BirdParentBrief {
  father: BirdParentBrief | null
  mother: BirdParentBrief | null
}

export interface BirdSummary {
  id: string
  lockNumber: string | null
  plateNumber: string | null
  markNumber: string | null
  sex: BirdSex
  name: string | null
  plumage: PlumageType
  plumageDetail: string | null
  bloodline: string | null
  weightGrams: number | null
  recordDate: string
  notes: string | null
  status: BirdStatus
  decommissionReason: DecommissionReason | null
  decommissionedAt: string | null
  decommissionNotes: string | null
  fatherId: string | null
  motherId: string | null
  father: BirdParentBrief | null
  mother: BirdParentBrief | null
  offspringCount: number
  createdAt: string
  updatedAt: string
}

export interface BirdDetail extends Omit<BirdSummary, 'father' | 'mother'> {
  father: BirdPedigreeNode | null
  mother: BirdPedigreeNode | null
  fullSiblings: BirdParentBrief[]
  halfSiblingsPaternal: BirdParentBrief[]
  halfSiblingsMaternal: BirdParentBrief[]
  offspring: BirdParentBrief[]
}

export interface BirdDashboardCounts {
  activeCount: number
  activeMales: number
  activeFemales: number
  decommissionedCount: number
  totalCount: number
}

export interface BirdSearchFilters {
  query?: string
  status?: BirdStatus | 'ALL'
  sex?: BirdSex | 'ALL'
  plumage?: PlumageType | 'ALL'
  decommissionReason?: DecommissionReason | 'ALL'
}

export interface ActionResult<T = undefined> {
  ok: boolean
  message?: string
  data?: T
  fieldErrors?: Record<string, string>
}
