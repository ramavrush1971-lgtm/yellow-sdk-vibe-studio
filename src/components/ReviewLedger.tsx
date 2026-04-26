import { testIds } from '../testids'

export interface ReviewLoopSummary {
  title: string
  objective: string
  findings: string[]
  fixes: string[]
  verification: string
}

interface ReviewLedgerProps {
  loops: ReviewLoopSummary[]
}

export default function ReviewLedger({ loops }: ReviewLedgerProps) {
  return (
    <section className="panel review-panel" data-testid={testIds.reviewLedger}>
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Review Ledger</p>
          <h3>Adversarial loops are part of the product.</h3>
        </div>
        <p className="panel-kicker">Review -&gt; fix -&gt; test</p>
      </div>

      <div className="review-grid">
        {loops.map((loop) => (
          <article className="review-card" key={loop.title}>
            <h4>{loop.title}</h4>
            <p className="review-objective">{loop.objective}</p>
            <p className="review-label">Issues found</p>
            <ul>
              {loop.findings.map((finding) => (
                <li key={finding}>{finding}</li>
              ))}
            </ul>
            <p className="review-label">Fixed</p>
            <ul>
              {loop.fixes.map((fix) => (
                <li key={fix}>{fix}</li>
              ))}
            </ul>
            <code>{loop.verification}</code>
          </article>
        ))}
      </div>
    </section>
  )
}
