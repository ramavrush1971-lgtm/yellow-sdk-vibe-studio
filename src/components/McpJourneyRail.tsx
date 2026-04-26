import { testIds } from '../testids'

const steps = [
  {
    title: 'Clone the source of truth',
    body: 'The Nitrolite repo stays local, so AI can inspect SDK docs, examples, and protocol context.',
  },
  {
    title: 'Boot the local MCP',
    body: 'The MCP server exposes SDK methods, types, resources, prompts, and scaffold templates.',
  },
  {
    title: 'Scaffold the first pass',
    body: 'The AI starts from the transfer-app template instead of hallucinating the integration.',
  },
  {
    title: 'Validate every import',
    body: 'The repo rejects legacy package names and pins @yellow-org/sdk@1.2.1 exactly.',
  },
  {
    title: 'Wrap the SDK once',
    body: 'Components talk to YellowClientPort so mock and live modes stay swappable.',
  },
  {
    title: 'Test the actual browser',
    body: 'Puppeteer drives the UI, captures screenshots, and checks responsive behavior.',
  },
  {
    title: 'Review, fix, repeat',
    body: 'Specialized reviewers attack SDK correctness, design quality, tests, security, and handoff clarity.',
  },
]

export default function McpJourneyRail() {
  return (
    <section className="panel rail-panel" data-testid={testIds.mcpJourney}>
      <div className="panel-heading">
        <div>
          <p className="eyebrow">AI + MCP Journey</p>
          <h3>The integration stays explainable.</h3>
        </div>
        <p className="panel-kicker">Nitrolite-informed</p>
      </div>

      <div className="journey-list">
        {steps.map((step, index) => (
          <article className="journey-step" key={step.title}>
            <span className="journey-index">{String(index + 1).padStart(2, '0')}</span>
            <div>
              <h4>{step.title}</h4>
              <p>{step.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
