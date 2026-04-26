# Yellow SDK Vibe Studio

A React + TypeScript frontend that demonstrates a polished, AI-assisted integration of `@yellow-org/sdk@1.2.1` using the local Nitrolite repo as the implementation source of truth.

## Snapshot status

This public repo is a live implementation snapshot, not the final handoff yet.

Built so far:

- premium single-page frontend with a strong hero, MCP journey rail, channel workbench, session lab, review ledger, and handoff panel
- adapter-first Yellow integration with deterministic mock mode and guarded live mode
- pinned `@yellow-org/sdk@1.2.1` usage
- stale-import guard against old package names
- Puppeteer mock-mode browser tests
- CI workflow for `npm run verify`

Still in progress:

- full README/handoff polish from the PRD
- `docs/PRD.md` copy and AI-journey evidence docs
- formal `REVIEW_LOG.md` loops
- GitHub issue creation via `gh api`

## Why the SDK is pinned

The PRD and local verification showed that `@yellow-org/sdk@1.2.1` exists while npm `latest` remained `1.2.0` during implementation research. This repo intentionally pins `1.2.1` exactly and rejects stale package names in CI.

## Requirements

- Node.js 20+
- npm
- GitHub CLI
- local Nitrolite clone
- browser wallet for live mode only

## Install

```bash
npm ci
cp .env.example .env.local
npm run dev
```

## Environment variables

See `.env.example`. The defaults target Yellow sandbox endpoints suitable for local/manual live checks.

## MCP setup

```bash
cp .mcp.example.json .mcp.json
```

Then replace the placeholder Nitrolite paths with your absolute local clone path.

## Verify

```bash
npm run check:imports
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

Or run the full gate:

```bash
npm run verify
```

## Current app structure

- `src/sdk/`: Yellow adapter layer, signers, mock client, live client
- `src/app/`: reducer-driven app state and composition
- `src/components/`: product UI sections
- `tests/e2e/`: Puppeteer tests
- `docs/screenshots/`: local screenshot outputs from E2E runs

## Safety

- No private keys are stored in the frontend.
- Mock mode is the default deterministic path.
- Live mode requires a browser wallet and keeps session-key material in memory only.
- App-session flows are educational and guarded; the app does not auto-run irreversible multi-party actions.
