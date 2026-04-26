import type { YellowOperationResult, YellowMode } from '../sdk/yellowPort'

const stages = [
  { method: 'connect', label: 'wallet + client', copy: 'Create the signed Yellow edge only once.' },
  { method: 'getConfig', label: 'inspect node', copy: 'Read the live config instead of hardcoding guesses.' },
  { method: 'deposit', label: 'deposit signed state', copy: 'Deposit is off-chain first, on-chain second.' },
  { method: 'checkpoint', label: 'checkpoint on-chain', copy: 'Move only the final signed state to chain.' },
  { method: 'transfer', label: 'transfer off-chain', copy: 'Keep the fast path away from the mempool.' },
  { method: 'createSessionKeyDemo', label: 'session scope', copy: 'Reduce prompts without hiding the risk surface.' },
]

interface StateTimelineProps {
  operations: YellowOperationResult[]
  mode: YellowMode
}

export default function StateTimeline({ operations, mode }: StateTimelineProps) {
  const completedMethods = new Set(operations.map((operation) => operation.method))

  return (
    <div className="timeline-poster" aria-hidden="true">
      <div className="poster-orbit poster-orbit-a" />
      <div className="poster-orbit poster-orbit-b" />
      <div className="poster-core">
        <p className="poster-mode">{mode === 'mock' ? 'Deterministic mock' : 'Live wallet mode'}</p>
        <h3>State channels feel instant when the flow is visible.</h3>
        <p>
          The poster view treats Yellow operations like a single story arc: co-sign, inspect, checkpoint only when you
          mean it.
        </p>
      </div>

      <div className="timeline-track">
        {stages.map((stage, index) => {
          const completed = completedMethods.has(stage.method)
          return (
            <div className={`timeline-stage ${completed ? 'timeline-stage-complete' : ''}`} key={stage.method}>
              <span className="timeline-index">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <p className="timeline-label">{stage.label}</p>
                <p className="timeline-copy">{stage.copy}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
