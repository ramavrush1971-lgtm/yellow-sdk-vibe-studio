import StatusBadge from './StatusBadge'
import type { YellowOperationResult } from '../sdk/yellowPort'
import { testIds } from '../testids'

interface OperationLogProps {
  operations: YellowOperationResult[]
  activeOperation?: YellowOperationResult
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function OperationLog({ operations, activeOperation }: OperationLogProps) {
  return (
    <section className="panel operation-log-panel" data-testid={testIds.operationLog}>
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Operation Log</p>
          <h3>Every step stays inspectable.</h3>
        </div>
        {activeOperation ? <StatusBadge phase={activeOperation.phase} /> : null}
      </div>

      {activeOperation ? (
        <div className="log-row log-row-active">
          <div>
            <p className="log-method">{activeOperation.method}</p>
            <p className="log-message">{activeOperation.message}</p>
          </div>
          <span className="log-time">now</span>
        </div>
      ) : null}

      {operations.length === 0 ? (
        <p className="empty-copy">
          Run the studio flow and each Yellow step will stack here with the off-chain or on-chain outcome attached.
        </p>
      ) : (
        <div className="log-list">
          {operations.map((operation) => (
            <article className="log-row" key={operation.id}>
              <div className="log-copy">
                <div className="log-meta">
                  <p className="log-method">{operation.method}</p>
                  <StatusBadge phase={operation.phase} />
                </div>
                <p className="log-message">{operation.message}</p>
                {operation.detail ? <p className="log-detail">{operation.detail}</p> : null}
                {operation.txHash ? <code className="log-hash">{operation.txHash}</code> : null}
              </div>
              <span className="log-time">{formatTime(operation.createdAt)}</span>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
