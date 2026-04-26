# Review Log

## Loop 1 - 2026-04-22

### Commands run

- `gh api user --jq .login`: pass
- `gh api repos/ramavrush1971-lgtm/yellow-sdk-vibe-studio`: pass after repo creation
- `npm view @yellow-org/sdk@1.2.1 version dist-tags --json`: pass
- `npm ci --prefix nitrolite/sdk/mcp`: pass
- `npm run typecheck --prefix nitrolite/sdk/mcp`: pass
- `npm run build --prefix nitrolite/sdk/mcp`: pass

### SDK Correctness Auditor

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| major | The target package version was not npm `latest`, which made a default install risky. | `npm view @yellow-org/sdk@1.2.1 version dist-tags --json` returned `latest: 1.2.0`. | Pinned `@yellow-org/sdk@1.2.1` exactly in `package.json`. | `npm run check:imports` |
| major | The app needed an adapter boundary before UI work to avoid SDK calls spreading across components. | Installed SDK inspection plus Nitrolite example-app patterns. | Added `YellowClientPort`, `YellowMockClient`, and `YellowLiveClient`. | `npm run typecheck` |

### Frontend Delight Critic

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| major | The default Vite shell looked nothing like the PRD. | Initial scaffold state. | Replaced the starter app with the hero, MCP rail, studio, session lab, review ledger, and handoff layout. | `npm run build` |

### Puppeteer/Test Engineer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| major | No deterministic browser tests existed yet. | Fresh repo state. | Added mock-mode Puppeteer tests and screenshot helpers. | `npm run test:e2e` |

### Security/Secrets Reviewer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| major | Live mode needed to keep wallet-sensitive behavior isolated and explicit. | PRD security requirements plus live adapter planning. | Scoped live behavior to the adapter and kept app-session automation read-only. | `npm run typecheck` |

### Repo/CI Maintainer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| major | The repo had no CI baseline and no stale-import enforcement. | Fresh scaffold state. | Added GitHub Actions verify workflow and `check-imports` guard. | `npm run lint` |

### Basic-AI Handoff Reviewer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| major | A weaker model would have had to guess folder roles and test selectors. | Initial repo shape. | Added explicit adapter folders, `data-testid` map, and stable mock flow controls. | `npm run test:e2e` |

### Fix summary

- Fixed: exact SDK pin, adapter-first architecture, mock/live split, CI baseline, import hygiene, initial browser tests, PRD-driven UI structure.
- Deferred with reason: detailed AI-journey docs and formal review log were left for a later documentation pass.
- New tests added: hero render, mock studio flow, responsive layout, review ledger visibility.

### Loop result

- Critical findings remaining: 0
- Major findings remaining: 4
- Next loop required: yes

## Loop 2 - 2026-04-26

### Commands run

- `npm run check:imports`: pass
- `npm run typecheck`: pass
- `npm run lint`: pass
- `npm run build`: pass
- `node --import tsx --test tests/e2e/hero.test.ts`: pass
- `node --import tsx --test tests/e2e/studio-mock-flow.test.ts`: pass
- `node --import tsx --test tests/e2e/responsive.test.ts`: pass
- `node --import tsx --test tests/e2e/review-ledger.test.ts`: pass
- `node --import tsx --test --test-concurrency=1 tests/e2e/*.test.ts`: pass

### SDK Correctness Auditor

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| medium | The initial bundle loaded the live adapter even though the app starts in mock mode. | Build output showed a heavy main bundle path for a mock-first UX. | Moved live RPC constants to `src/sdk/liveRpcOverview.ts` and lazy-loaded `YellowLiveClient`. | `npm run build` |

### Frontend Delight Critic

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| medium | Some UI strings had encoding damage and reduced polish. | Visible `â€¦` and similar mojibake in labels and log copy. | Normalized affected strings while touching the related components and adapter copy. | `npm run lint` |

### Puppeteer/Test Engineer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| major | The full Puppeteer suite hung when run as a wildcard from the Node test runner. | `node --import tsx --test tests/e2e/*.test.ts` timed out, while individual files passed. | Forced sequential execution with `--test-concurrency=1`. | `npm run test:e2e` |
| medium | `networkidle0` waits were too slow and brittle for the local Vite dev server. | Single-file tests passed but took much longer than necessary. | Switched test navigation waits to `domcontentloaded`. | `npm run test:e2e` |

### Security/Secrets Reviewer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| none | Reviewed wallet handling and session-key scope after the live adapter refactor. | `src/sdk/yellowLiveClient.ts` and `src/sdk/walletSigners.ts` inspection. | No new issue found. | `npm run typecheck` |

### Repo/CI Maintainer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| none | Reviewed CI impact of the E2E fixes. | CI still uses `npm run verify`, which now includes serialized E2E execution. | No extra change required. | `npm run test:e2e` |

### Basic-AI Handoff Reviewer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| none | Rechecked whether a weaker model could follow the code after the adapter split and test hardening changes. | `src/app/App.tsx`, `src/sdk/`, and `tests/e2e/` inspection. | No new issue found. | `npm run typecheck` |

### Fix summary

- Fixed: E2E hang, slow test waits, mock-first bundle pressure, string-encoding polish issues.
- Deferred with reason: formal PRD copy, AI-journey writeup, and review log still needed to be added to the repo.
- New tests added: none; the work hardened existing tests and made the suite deterministic.

### Loop result

- Critical findings remaining: 0
- Major findings remaining: 0
- Next loop required: yes

## Loop 3 - 2026-04-26

### Commands run

- `gh api --method PATCH repos/ramavrush1971-lgtm/yellow-sdk-vibe-studio -f private=false`: pass
- `npm run check:imports`: pass
- `npm run typecheck`: pass
- `npm run lint`: pass
- `npm run build`: pass
- `npm run test:e2e`: pass
- `git push -u origin main`: pass

### SDK Correctness Auditor

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| none | Rechecked the live adapter after the lazy-load split. | `src/sdk/yellowLiveClient.ts` and `src/sdk/liveRpcOverview.ts` inspection. | No new issue found. | `npm run typecheck` |

### Frontend Delight Critic

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| medium | The public repo still exposed a default Vite README instead of product-specific setup and safety notes. | Root `README.md` before replacement. | Replaced it with a project README that reflects the current snapshot and setup. | `npm run lint` |

### Puppeteer/Test Engineer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| none | Rechecked screenshot generation after the stabilized E2E run. | Files present in `docs/screenshots/`. | Committed screenshot evidence to the public repo. | `npm run test:e2e` |

### Security/Secrets Reviewer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| none | Rechecked the public repo contents for accidental secrets before push. | `.env.example`, `.gitignore`, and repo status inspection. | No secret file was committed. | `git status --short` |

### Repo/CI Maintainer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| medium | The repo still lacked PRD and AI-journey documentation inside the app tree. | Missing `docs/PRD.md`, missing `docs/ai-journey/`, missing `REVIEW_LOG.md`. | Added the PRD snapshot, AI-journey docs, and this review log. | `git status --short` |

### Basic-AI Handoff Reviewer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| medium | A weaker model still had no written explanation of the local Nitrolite fallback path. | No repo doc explained the unavailable MCP route and source-inspection fallback. | Added `docs/ai-journey/README.md`, `local-sdk-verification.md`, and `discrepancies.md`. | Manual doc review |

### Fix summary

- Fixed: public README, PRD snapshot placement, AI-journey docs, formal review-log history, public push of the working snapshot.
- Deferred with reason: manual live-wallet walkthrough and `gh api` issue creation are still open work items.
- New tests added: none; this loop focused on public handoff quality and evidence.

### Loop result

- Critical findings remaining: 0
- Major findings remaining: 0
- Next loop required: yes
