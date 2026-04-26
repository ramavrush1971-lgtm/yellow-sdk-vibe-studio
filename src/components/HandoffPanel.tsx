import { testIds } from '../testids'

interface HandoffPanelProps {
  repoUrl: string
  commands: string[]
  paths: string[]
}

export default function HandoffPanel({ repoUrl, commands, paths }: HandoffPanelProps) {
  return (
    <section className="panel handoff-panel" data-testid={testIds.handoffPanel}>
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Handoff</p>
          <h3>Everything needed to repeat the build stays close.</h3>
        </div>
        <a className="inline-link" href={repoUrl} rel="noreferrer" target="_blank">
          Open GitHub repo
        </a>
      </div>

      <div className="handoff-grid">
        <article>
          <h4>Run next</h4>
          <ul className="handoff-list">
            {commands.map((command) => (
              <li key={command}>
                <code>{command}</code>
              </li>
            ))}
          </ul>
        </article>

        <article>
          <h4>Paths created</h4>
          <ul className="handoff-list">
            {paths.map((path) => (
              <li key={path}>
                <code>{path}</code>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  )
}
