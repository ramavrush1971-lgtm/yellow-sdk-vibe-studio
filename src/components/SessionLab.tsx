import type { YellowMode } from '../sdk/yellowPort'
import { testIds } from '../testids'

interface SessionLabProps {
  mode: YellowMode
  sessionKeyEnabled: boolean
  onSessionKeyDemo(): void
  onAppSessionDemo(): void
}

export default function SessionLab({
  mode,
  sessionKeyEnabled,
  onSessionKeyDemo,
  onAppSessionDemo,
}: SessionLabProps) {
  return (
    <section className="panel session-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Session Lab</p>
          <h3>Show the shortcut without hiding the risk.</h3>
        </div>
        <p className="panel-kicker">{sessionKeyEnabled ? 'Scoped key active' : 'Wallet-signed only'}</p>
      </div>

      <div className="session-grid">
        <article className="session-card">
          <h4>Enable session-key demo</h4>
          <p>
            Reduced wallet prompts are useful, but only when the scope, expiry, and revocation story stay visible to
            the user.
          </p>
          <button className="button button-secondary" data-testid={testIds.sessionKeyDemo} onClick={onSessionKeyDemo}>
            Enable session-key demo
          </button>
        </article>

        <article className="session-card">
          <h4>Prepare app-session blueprint</h4>
          <p>
            App sessions need registry metadata, quorum signatures, and sometimes owner approval. The studio explains
            the sequence and only automates the safe parts.
          </p>
          <button className="button button-ghost" data-testid={testIds.appSessionDemo} onClick={onAppSessionDemo}>
            Prepare app-session demo
          </button>
        </article>
      </div>

      <p className="session-note">
        {mode === 'mock'
          ? 'Mock mode keeps the demo deterministic while still proving the session lifecycle in the browser.'
          : 'Live mode keeps session keys in memory only and avoids auto-running multi-party app-session writes.'}
      </p>
    </section>
  )
}
