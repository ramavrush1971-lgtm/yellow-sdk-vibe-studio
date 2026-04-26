import StateTimeline from './StateTimeline'
import type { YellowMode, YellowOperationResult } from '../sdk/yellowPort'
import { testIds } from '../testids'

interface HeroProps {
  mode: YellowMode
  operations: YellowOperationResult[]
  onPrimaryCta(): void
}

export default function Hero({ mode, operations, onPrimaryCta }: HeroProps) {
  return (
    <section className="hero-shell">
      <div className="hero-copy">
        <p className="eyebrow">Yellow SDK Vibe Studio</p>
        <h1 data-testid={testIds.heroTitle}>Build a Yellow channel app in one flow.</h1>
        <p className="hero-body">
          Clone Nitrolite. Verify the exact SDK surface. Ship a frontend that feels designed, not guessed, with review
          loops and Puppeteer evidence attached to every Yellow step.
        </p>
        <div className="hero-actions">
          <button className="button button-primary" data-testid={testIds.heroPrimaryCta} onClick={onPrimaryCta}>
            Open the studio
          </button>
          <p className="hero-footnote">
            Mock-first for CI, live-ready for manual wallet checks, and honest about the gaps AI still needs to verify.
          </p>
        </div>
      </div>

      <StateTimeline mode={mode} operations={operations} />
    </section>
  )
}
