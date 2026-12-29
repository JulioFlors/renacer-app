import type { BirdStatus, DecommissionReason } from '@package/database/enums'

import { Badge } from '../ui/badge/Badge'

import { DECOMMISSION_REASON_LABELS, STATUS_LABELS } from '@/config'

interface BirdStatusBadgeProps {
  status: BirdStatus
  reason?: DecommissionReason | null
  showReason?: boolean
  size?: 'default' | 'sm'
}

export function BirdStatusBadge({
  status,
  reason,
  showReason = false,
  size = 'sm',
}: BirdStatusBadgeProps) {
  if (status === 'ACTIVE') {
    return (
      <Badge size={size} variant="green">
        {STATUS_LABELS.ACTIVE}
      </Badge>
    )
  }

  const isMortality =
    reason === 'DIED_IN_FIGHT' ||
    reason === 'DIED_ILLNESS' ||
    reason === 'DIED_ACCIDENT' ||
    reason === 'DIED_NATURAL'

  const label =
    showReason && reason ? DECOMMISSION_REASON_LABELS[reason] : STATUS_LABELS.DECOMMISSIONED

  return (
    <Badge size={size} variant={isMortality ? 'destructive' : 'warning'}>
      {label}
    </Badge>
  )
}
