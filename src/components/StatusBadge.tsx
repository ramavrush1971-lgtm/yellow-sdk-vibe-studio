import type { OperationPhase } from '../sdk/yellowPort'

const labels: Record<OperationPhase, string> = {
  idle: 'Idle',
  'connecting-wallet': 'Connecting',
  'creating-client': 'Creating Client',
  'fetching-config': 'Inspecting',
  signing: 'Signing',
  'submitted-offchain': 'Off-Chain',
  checkpointing: 'Checkpointing',
  confirmed: 'Confirmed',
  failed: 'Needs Fix',
}

const classes: Record<OperationPhase, string> = {
  idle: 'badge-neutral',
  'connecting-wallet': 'badge-neutral',
  'creating-client': 'badge-neutral',
  'fetching-config': 'badge-neutral',
  signing: 'badge-neutral',
  'submitted-offchain': 'badge-warning',
  checkpointing: 'badge-warning',
  confirmed: 'badge-success',
  failed: 'badge-danger',
}

interface StatusBadgeProps {
  phase?: OperationPhase
}

export default function StatusBadge({ phase = 'idle' }: StatusBadgeProps) {
  return <span className={`status-badge ${classes[phase]}`}>{labels[phase]}</span>
}
