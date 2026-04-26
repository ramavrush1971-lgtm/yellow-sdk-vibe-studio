# PRD: Yellow SDK Vibe Studio

**Product:** Yellow SDK Vibe Studio — an AI/MCP-scaffolded frontend that demonstrates how quickly a polished Yellow/Nitrolite state-channel app can be built with the TypeScript SDK and AI tools.  
**PRD version:** 1.0  
**Date:** 2026-04-21  
**Primary owner:** Vrushali, in the currently authenticated GitHub account on the implementation machine  
**Target GitHub repo:** `yellow-sdk-vibe-studio` under Vrushali's logged-in GitHub account  
**Primary SDK:** `@yellow-org/sdk@1.2.1` pinned exactly  
**Primary repo to clone and inspect:** `layer-3/nitrolite`  
**Primary AI integration:** Local Nitrolite MCP server from the cloned Nitrolite repo plus GitHub Copilot MCP through `gh copilot mcp`  
**Primary test layer:** Puppeteer end-to-end frontend tests in mock mode, plus manual live-sandbox wallet checks

---

## 0. Verification and honesty note

This PRD is build-ready and source-grounded, but it is not claiming the application has already been created in Vrushali's GitHub account. During this PRD authoring session, the environment could read public web sources and the npm registry, but could not clone GitHub due DNS resolution failure and did not have the `gh` CLI installed. Therefore, every local verification and GitHub write step is specified as an explicit command for Vrushali's implementation machine.

The implementation agent must stop and fix the local environment if any of these checks fail:

```bash
node --version          # must be >= 20
npm --version
git --version
gh --version            # required because the repo must be created via gh api
npm view @yellow-org/sdk@1.2.1 version dist-tags --json
```

Expected package-version finding from this PRD research:

```json
{
  "version": "1.2.1",
  "dist-tags": {
    "alpha": "1.2.1",
    "latest": "1.2.0"
  }
}
```

Implication: do **not** install `@yellow-org/sdk@latest`; install `@yellow-org/sdk@1.2.1` exactly.

---

## 1. Executive brief

Build a separate React + TypeScript frontend repo that demonstrates a first-class Yellow SDK integration journey. The product should feel like a premium developer demo, not a generic dashboard. It should combine:

1. A beautiful, article-informed frontend that follows GPT-5.4 frontend guidance: strong visual thesis, one memorable composition, explicit design system constraints, mood-board-like direction, functional completeness, responsive behavior, and tool-verified UI quality.
2. A practical Yellow SDK playground: connect wallet, create a Clearnode client, inspect config/assets/balances, set home blockchain, deposit, checkpoint, transfer, acknowledge, and demonstrate session-key/app-session concepts.
3. A visible AI journey: show how the local Nitrolite MCP server helped scaffold and verify the integration, how AI tools found the right SDK methods, and how review/fix loops hardened the app.
4. A rigorous self-adversarial development process: AI builds, reviewers attack, builder fixes, tests rerun, screenshots captured, and the review log documents every loop until all acceptance gates are green.
5. Puppeteer frontend tests that prove the app works in deterministic mock mode without requiring a wallet or live Clearnode in CI.

The final result should be convincing to three audiences at once:

- **Developers:** “I can integrate Yellow SDK quickly because the MCP, docs, examples, and TS types tell the AI exactly what to do.”
- **Product/design reviewers:** “This does not look like an AI-generated admin dashboard; it is intentional, polished, and memorable.”
- **SDK maintainers:** “The app uses `@yellow-org/sdk@1.2.1` correctly, with pinned imports, flow ordering, error handling, tests, and migration-aware safeguards.”

---

## 2. Source-of-truth hierarchy

The implementation agent must use this hierarchy whenever sources conflict:

1. **Installed package types:** `node_modules/@yellow-org/sdk` after installing exact version `1.2.1`.
2. **Local Nitrolite MCP server:** cloned `layer-3/nitrolite/sdk/mcp`, queried from an AI tool.
3. **Local Nitrolite TypeScript SDK source/examples/docs:** cloned `layer-3/nitrolite/sdk/ts`, including example app and README.
4. **Yellow documentation:** API reference, configuration, examples, and getting-started pages.
5. **Nitrolite release notes and README:** protocol concepts, sandbox details, app registry/gated actions, migration details.
6. **OpenAI frontend article:** design and AI frontend workflow guidance.

Hard rule: if the local MCP or installed TypeScript types disagree with this PRD, the local MCP and installed package win. The agent must record the mismatch in `docs/ai-journey/discrepancies.md` and update implementation accordingly.

---

## 3. Research summary that must guide implementation

### 3.1 OpenAI frontend article takeaways

The frontend must be intentionally designed before coding. The AI should start with a visual thesis, content plan, and interaction thesis. It should avoid generic component soup, prioritize one strong composition, use brand and narrative hierarchy, test desktop and mobile, inspect the rendered page, and use tools like Playwright/Puppeteer-style browser control to verify actual UI quality.

Implementation translation:

- Start with a **single visual thesis**: “state channels feel instant because the app turns complex settlement into a live, inspectable timeline.”
- Use **one memorable first viewport**: full-bleed hero with a live state-machine visualization, not a grid of cards.
- Use **brand-first copy**: “Build a Yellow channel app in one flow.” is louder than generic headings like “Dashboard.”
- Use **tool-based inspection**: Puppeteer screenshots and responsive tests are required, not optional.
- Use **functional completeness**: flows must have real loading, success, error, empty, and mocked states.

### 3.2 Nitrolite repo takeaways

The Nitrolite repo is a lightweight state-channel framework for Ethereum and other EVM-compatible chains. The repo includes smart contracts, Clearnode, Go SDK, TypeScript SDK, Cerebro, docs, and a local MCP server. The root `.mcp.json` configures:

```json
{
  "mcpServers": {
    "github": {
      "command": "gh",
      "args": ["copilot", "mcp"]
    },
    "nitrolite": {
      "command": "npm",
      "args": ["--prefix", "sdk/mcp", "exec", "--", "tsx", "sdk/mcp/src/index.ts"]
    }
  }
}
```

The MCP server exposes SDK knowledge for AI tools, including TypeScript and Go SDK methods/types/enums, source and protocol docs, examples, use cases, migration notes, and prompts. It provides tools such as:

- `lookup_method`
- `lookup_type`
- `search_api`
- `scaffold_project`
- `get_rpc_method`
- `lookup_rpc_method`
- `validate_import`
- `explain_concept`

It also exposes scaffold templates including:

- `transfer-app`
- `app-session`
- `ai-agent`
- `go-transfer-app`
- `go-app-session`
- `go-ai-agent`

Implementation translation:

- The AI must use the local MCP before writing SDK integration code.
- The AI must use `scaffold_project` as a seed/prototype, but still port the result into a separate app repo.
- The AI must call `lookup_method` and/or inspect installed types before using each SDK method.
- The AI must call `validate_import` or equivalent checks so no old package name slips in.

### 3.3 Yellow SDK TypeScript takeaways

Use `@yellow-org/sdk`, not stale package names.

Correct current integration direction:

- Install `@yellow-org/sdk@1.2.1` exactly.
- Use `Client` as the single high-level entry point.
- Use `withBlockchainRPC` for checkpoint/on-chain operations.
- Use `createSigners` for Node/script flows, but use browser-wallet signers for frontend flows.
- Use high-level state operations for user-facing flows:
  - `deposit`
  - `withdraw`
  - `transfer`
  - `closeHomeChannel`
  - `acknowledge`
- Use `checkpoint` to submit relevant signed states on-chain.
- Use Decimal values for amounts.
- Use bigint chain IDs.
- Set or verify home blockchain when flows may create a channel.
- Use allowance checks and token approval flow before ERC-20 deposits.
- Prefer high-level APIs for app UX; use low-level RPC only for inspection, config, or advanced flows.
- Session keys can reduce wallet prompts, but must be opt-in and safely scoped.

Important stale-doc guard:

Some older examples or root-level snippets may still reference historical packages such as `@layer-3/nitrolite` or `@erc7824/nitrolite`. This app must fail CI if either old package is imported.

### 3.4 v1.2-era Nitrolite/Yellow features to expose

The product should visibly acknowledge v1.2-era improvements:

- App Registry
- Gated Actions
- security-token locking/allowances
- new Clearnode V1 Sandbox
- updated TS example app/reference flows
- app-session lifecycle scripts and concepts

The app does not need to perform irreversible token-locking automatically. It should make any gated/security-token flows explicit, guarded, and user-confirmed.

### 3.5 GitHub API requirement

The app repo must be created under the authenticated GitHub user using `gh api`, not by manually clicking GitHub UI and not by `gh repo create`.

### 3.6 Puppeteer requirement

Puppeteer must drive Chrome/Chromium browser sessions to verify the rendered frontend. Tests must run against mock mode in CI so they are deterministic and wallet-free. Live-sandbox/wallet checks can be manual or optional headed tests.

---

## 4. Product name and positioning

### 4.1 Name

**Yellow SDK Vibe Studio**

### 4.2 One-sentence positioning

A polished AI-assisted studio that shows developers how to scaffold, verify, and ship a Yellow state-channel frontend with the local Nitrolite MCP server and `@yellow-org/sdk@1.2.1`.

### 4.3 Product promise

“Clone Nitrolite, connect the MCP, ask the AI to scaffold, and watch a typed, tested channel app come together with review loops that catch SDK, UX, and test issues before they ship.”

### 4.4 What this must not become

- Not a plain “Connect Wallet / Deposit / Transfer” admin dashboard.
- Not a stale SDK demo using old imports.
- Not a generated UI with purple gradients and generic cards.
- Not a proof-of-concept without tests.
- Not a repo that only works on the original developer’s machine.
- Not a frontend that stores private keys or hides wallet risk.

---

## 5. Users and personas

### 5.1 Primary persona: AI-assisted dApp developer

- Wants to build a state-channel UX quickly.
- Uses Cursor, Claude Code, Windsurf, GitHub Copilot, or another MCP-aware AI tool.
- Needs reliable SDK method names and examples.
- Values a strong scaffold and explicit prompts.

Success moment: “I can see exactly which MCP calls were useful, what code they led to, and how to repeat the workflow.”

### 5.2 Secondary persona: Yellow/Nitrolite SDK maintainer

- Wants confidence that the frontend uses the SDK correctly.
- Cares about stale imports, channel lifecycle correctness, checkpoint ordering, token allowance handling, and session-key safety.
- Wants evidence: logs, tests, screenshots, review loops.

Success moment: “The app demonstrates the new SDK cleanly and catches common mistakes.”

### 5.3 Secondary persona: design/product reviewer

- Wants the app to feel premium, clear, and current.
- Cares about narrative flow, visual hierarchy, motion restraint, accessibility, and mobile behavior.

Success moment: “This is a frontend I would share publicly.”

### 5.4 Secondary persona: basic AI model implementing the PRD

- May not infer missing steps well.
- May hallucinate SDK methods if not forced to query MCP/types.
- Needs exact command order, stop conditions, and review prompts.

Success moment: “Following the checklist produces a working repo without hidden assumptions.”

---

## 6. Goals, non-goals, and success metrics

### 6.1 Goals

1. Create a separate GitHub repo under Vrushali’s authenticated account using `gh api`.
2. Use the cloned Nitrolite repo’s local MCP server as the authoritative AI context provider.
3. Build a React + TypeScript frontend using exact `@yellow-org/sdk@1.2.1`.
4. Demonstrate Yellow SDK state-channel flows in a safe, polished UI.
5. Document the AI/MCP journey inside the repo and inside the app.
6. Prove the app with Puppeteer tests in deterministic mock mode.
7. Run repeated self-adversarial review/fix loops until all gates are green.
8. Leave behind a clean handoff: README, PRD, journey docs, review logs, tests, CI, and screenshots.

### 6.2 Non-goals

1. Do not build a backend service unless a later product decision explicitly requires it.
2. Do not store user private keys in the frontend.
3. Do not automate real wallet approvals in CI.
4. Do not assume token-locking/gated actions can be performed casually; keep those actions guarded.
5. Do not modify the upstream Nitrolite repo while building the app repo.
6. Do not rely on package `latest` tags.
7. Do not ship old imports from `@layer-3/nitrolite` or `@erc7824/nitrolite`.

### 6.3 Success metrics

Minimum success:

- Repo exists under Vrushali’s authenticated GitHub account.
- `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run test:e2e` pass.
- `package-lock.json` resolves `@yellow-org/sdk` to `1.2.1`.
- No old package imports exist.
- App can run in mock mode without wallet.
- Puppeteer captures desktop and mobile screenshots.
- README explains how local MCP was used.
- `docs/ai-journey/` contains MCP lookup/scaffold/review notes.
- `REVIEW_LOG.md` shows at least three review/fix loops or two consecutive zero-major review passes, whichever takes longer.

Preferred success:

- Live sandbox flow can connect via browser wallet and fetch Clearnode config.
- Deposit/checkpoint and transfer flows are implemented with correct guarded UX.
- Session-key concept is demonstrated safely.
- App registry/gated action section clearly explains v1.2-era flow and guards irreversible actions.
- Design feels intentionally crafted and passes the frontend design review rubric.

---

## 7. Environment and setup assumptions

### 7.1 Required tools

Install before starting:

```bash
node --version     # >= 20
npm --version
git --version
gh --version
jq --version
```

Recommended:

```bash
code --version     # optional, for VS Code/Copilot/Cursor-like workflows
```

Browser requirement:

- Puppeteer will install or use Chromium/Chrome for CI.
- Local headed testing should use Chrome/Chromium.

### 7.2 Required accounts

- Vrushali must be logged in through `gh auth login`.
- The active GitHub account must be the account where the app repo should live.
- A browser wallet is needed only for optional live-sandbox checks.

### 7.3 Required local paths

Use these environment variables exactly during implementation:

```bash
export WORKSPACE="$HOME/src"
export NITROLITE_DIR="$WORKSPACE/nitrolite"
export APP_REPO="yellow-sdk-vibe-studio"
export APP_DIR="$WORKSPACE/$APP_REPO"
```

---

## 8. Hard stop conditions

The implementation agent must stop and fix before continuing if any condition occurs:

1. `gh api user --jq .login` is not Vrushali’s intended account.
2. `npm view @yellow-org/sdk@1.2.1 version` does not return `1.2.1`.
3. `npm --prefix "$NITROLITE_DIR/sdk/mcp" run typecheck` fails.
4. The AI tool cannot see the Nitrolite MCP server after app repo `.mcp.json` is created.
5. Any app code imports `@layer-3/nitrolite` or `@erc7824/nitrolite`.
6. Any frontend code requests or stores a raw private key.
7. Puppeteer cannot launch in CI mode.
8. The app cannot run without a wallet in mock mode.
9. The first viewport looks like a generic dashboard rather than a designed product page.
10. Any self-review loop finds a critical SDK correctness issue.

---

## 9. Repo creation using `gh api`

### 9.1 Authenticate and verify user

```bash
set -euo pipefail

export WORKSPACE="$HOME/src"
export NITROLITE_DIR="$WORKSPACE/nitrolite"
export APP_REPO="yellow-sdk-vibe-studio"
export APP_DIR="$WORKSPACE/$APP_REPO"

mkdir -p "$WORKSPACE"

gh auth status
export GH_LOGIN="$(gh api user --jq .login)"
echo "Authenticated GitHub login: $GH_LOGIN"

echo "STOP if this is not Vrushali's intended GitHub account."
```

The AI agent must not guess. It must display the authenticated login in the terminal/log and require the human operator to have already authenticated as Vrushali.

### 9.2 Create the app repo via GitHub REST API

Default visibility should be private until the security and docs review passes. To make it public later, use a separate explicit action.

```bash
set -euo pipefail

# Check whether repo already exists.
if gh api "repos/$GH_LOGIN/$APP_REPO" >/tmp/existing-repo.json 2>/dev/null; then
  echo "Repo already exists: $GH_LOGIN/$APP_REPO"
else
  gh api --method POST /user/repos \
    -f name="$APP_REPO" \
    -f description="AI/MCP-scaffolded Yellow SDK frontend demo using @yellow-org/sdk@1.2.1" \
    -F private=true \
    -F has_issues=true \
    -F has_projects=true \
    -F has_wiki=false \
    -F auto_init=false
fi
```

### 9.3 Initialize local app repo

```bash
rm -rf "$APP_DIR"
npm create vite@latest "$APP_DIR" -- --template react-ts
cd "$APP_DIR"

git init -b main
git remote add origin "git@github.com:$GH_LOGIN/$APP_REPO.git"
```

If SSH is not configured, use the HTTPS remote shown by:

```bash
gh api "repos/$GH_LOGIN/$APP_REPO" --jq .clone_url
```

---

## 10. Clone and verify Nitrolite locally

### 10.1 Clone repo

```bash
set -euo pipefail
mkdir -p "$WORKSPACE"

if [ -d "$NITROLITE_DIR/.git" ]; then
  cd "$NITROLITE_DIR"
  git fetch --all --prune
  git pull --ff-only
else
  git clone https://github.com/layer-3/nitrolite.git "$NITROLITE_DIR"
fi

cd "$NITROLITE_DIR"
git status --short
git rev-parse --show-toplevel
git log -1 --oneline
```

### 10.2 Verify local MCP package

```bash
cd "$NITROLITE_DIR/sdk/mcp"
npm install
npm run typecheck
npm run build
cd "$NITROLITE_DIR"
```

### 10.3 Record local SDK evidence into app repo

```bash
cd "$APP_DIR"
mkdir -p docs/ai-journey/local-evidence

{
  echo "# Local Nitrolite Evidence"
  echo
  echo "Date: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo
  echo "## Commit"
  cd "$NITROLITE_DIR"
  git log -1 --oneline
  echo
  echo "## MCP package scripts"
  cat "$NITROLITE_DIR/sdk/mcp/package.json"
  echo
  echo "## SDK package docs snippets"
  sed -n '1,260p' "$NITROLITE_DIR/sdk/ts/README.md" || true
} > "$APP_DIR/docs/ai-journey/local-evidence/nitrolite-local-snapshot.md"
```

### 10.4 Search for SDK symbols locally

```bash
cd "$APP_DIR"
mkdir -p docs/ai-journey/local-evidence

{
  echo "# Local SDK Symbol Search"
  echo
  echo "## Client / withBlockchainRPC / createSigners / ChannelDefaultSigner"
  grep -R "Client\|withBlockchainRPC\|createSigners\|ChannelDefaultSigner" \
    "$NITROLITE_DIR/sdk/ts" \
    --include='*.ts' --include='*.tsx' --include='*.md' \
    | head -200 || true
  echo
  echo "## deposit / checkpoint / transfer / acknowledge"
  grep -R "deposit\|checkpoint\|transfer\|acknowledge" \
    "$NITROLITE_DIR/sdk/ts" \
    --include='*.ts' --include='*.tsx' --include='*.md' \
    | head -240 || true
  echo
  echo "## app session / session key"
  grep -R "app session\|appSession\|session key\|SessionKey\|submitSession" \
    "$NITROLITE_DIR/sdk/ts" "$NITROLITE_DIR/docs" \
    --include='*.ts' --include='*.tsx' --include='*.md' \
    | head -240 || true
} > docs/ai-journey/local-evidence/sdk-symbol-search.md
```

---

## 11. Configure local MCP for the app repo

The Nitrolite repo’s root `.mcp.json` uses relative paths that only work from the Nitrolite root. The app repo is separate, so create an app-local `.mcp.json` with absolute paths to the cloned Nitrolite MCP server.

```bash
cd "$APP_DIR"
cat > .mcp.json <<EOF
{
  "mcpServers": {
    "github": {
      "command": "gh",
      "args": ["copilot", "mcp"]
    },
    "nitrolite": {
      "command": "npm",
      "args": [
        "--prefix",
        "$NITROLITE_DIR/sdk/mcp",
        "exec",
        "--",
        "tsx",
        "$NITROLITE_DIR/sdk/mcp/src/index.ts"
      ]
    }
  }
}
EOF
```

Commit `.mcp.json` only if the path strategy is acceptable for the team. If the repo should be machine-independent, commit `.mcp.example.json` and keep `.mcp.json` ignored.

Recommended approach:

```bash
cp .mcp.json .mcp.example.json
printf "\n# local MCP config may contain absolute paths\n.mcp.json\n" >> .gitignore
```

The README must tell developers to copy `.mcp.example.json` to `.mcp.json` and adjust `NITROLITE_DIR`.

---

## 12. AI/MCP usage protocol

The AI implementation agent must treat MCP calls as mandatory source checks, not optional assistance.

### 12.1 Required MCP smoke prompts

Open the app repo in the MCP-aware AI tool and run these prompts. Store the answers in `docs/ai-journey/00-mcp-smoke-test.md`.

Prompt:

```text
Use the nitrolite MCP server. Do not answer from memory.

1. Explain what Nitrolite Clearnode is and what a payment channel lifecycle looks like.
2. List the exact TypeScript SDK import path for Client, withBlockchainRPC, createSigners, and Decimal usage.
3. Lookup the methods deposit, checkpoint, transfer, acknowledge, closeHomeChannel, getConfig, getBalances, getAssets, and any app-session related methods.
4. Validate that @yellow-org/sdk is the correct package import and that @layer-3/nitrolite and @erc7824/nitrolite are stale for this app.
5. Tell me which scaffold template should seed a TypeScript transfer app and which template should seed app-session concepts.
Return the MCP tool names used and concise conclusions.
```

The AI must use these MCP tools or their equivalents:

- `explain_concept`
- `lookup_method`
- `lookup_type`
- `search_api`
- `validate_import`

### 12.2 Required scaffold prompt

Prompt:

```text
Use nitrolite MCP scaffold_project.

Create a TypeScript transfer-app scaffold as a reference implementation for Yellow SDK integration. Do not write it directly into the final app yet. Return the generated files or instructions, then summarize:

- required imports
- client creation steps
- deposit/checkpoint flow
- transfer flow
- acknowledge flow
- error states
- where this scaffold is incomplete for a polished React frontend

Save your summary to docs/ai-journey/01-mcp-scaffold-transfer-app.md.
```

If the MCP tool writes files, write them under:

```text
docs/ai-journey/mcp-scaffold-transfer-app/
```

If the MCP tool only returns text, paste/save the returned text under:

```text
docs/ai-journey/01-mcp-scaffold-transfer-app.md
```

### 12.3 Required app-session prompt

Prompt:

```text
Use nitrolite MCP scaffold_project or search_api for app-session/session-key examples.

Produce a minimal TypeScript reference for app sessions and session keys. Do not wire irreversible gated/security-token actions into the UI without explicit confirmation. Summarize what is safe to demonstrate in the frontend and what must remain manual/guarded.

Save the answer to docs/ai-journey/02-mcp-app-session-and-session-key.md.
```

### 12.4 Required SDK API confirmation prompt before coding

Prompt:

```text
Before writing SDK integration code, use nitrolite MCP and local installed @yellow-org/sdk@1.2.1 types.

Create a method-by-method contract table for the app adapter:
- method name
- SDK method(s) used
- expected inputs
- expected return shape or safe abstraction
- whether it requires wallet signature
- whether it requires on-chain transaction/checkpoint
- whether it should run in mock mode
- common errors

Methods required: connect, close, getConfig, getAssets, getBalances, getChannels, setHomeBlockchain, deposit, checkpoint, transfer, acknowledge, createSessionKeyDemo, appSessionDemo.

Save to docs/ai-journey/03-sdk-contract-table.md.
```

---

## 13. Application concept

### 13.1 Core narrative

The app is a guided studio. The top half sells the idea; the lower half lets developers execute or simulate the integration.

Narrative flow:

1. **Hero:** “Build a Yellow channel app in one flow.”
2. **MCP rail:** Clone Nitrolite → connect MCP → scaffold → verify imports → build adapter → test with Puppeteer.
3. **Channel workbench:** Connect wallet or enter mock mode → inspect config → set asset/chain → deposit/checkpoint → transfer → acknowledge.
4. **Session lab:** Explain session keys and app sessions with safe demos.
5. **Review ledger:** Show review/fix loops and test evidence.
6. **Handoff:** Links to README, commands, MCP prompts, and screenshots.

### 13.2 The “wow” interaction

A live state-channel timeline runs through the page:

```text
Wallet connected → Client created → Config fetched → Channel funded → State signed → Checkpointed → Transfer final instantly → Acknowledged → Session key enabled
```

Each SDK operation lights up the timeline with:

- method name
- signer needed
- off-chain vs on-chain indicator
- mock/live badge
- status: idle, signing, pending, checkpointing, confirmed, failed

### 13.3 Pages/routes

Use React Router only if needed. A single-page app with anchor sections is acceptable and simpler. Required sections:

1. `#hero`
2. `#mcp-journey`
3. `#studio`
4. `#session-lab`
5. `#review-ledger`
6. `#handoff`

Optional routes:

- `/journey` for deeper AI/MCP documentation.
- `/screenshots` for Puppeteer output gallery.

For simplicity, implement as one SPA first. Add routes only after the first complete review loop passes.

---

## 14. Visual and interaction design requirements

### 14.1 Visual thesis

“Yellow turns blockchain settlement into a fast, inspectable state machine.”

Design language:

- warm yellow energy
- technical but human
- crisp off-white canvas
- dark ink typography
- thin-line protocol diagrams
- motion that feels like packets/state updates, not confetti

### 14.2 Layout requirements

The first viewport must not look like a dashboard. It should be poster-like.

Hero composition:

- Left: large headline, compact subtitle, two CTAs.
- Right: animated state-channel timeline/diagram.
- Bottom: narrow proof strip with “MCP scaffold,” “SDK pinned,” “Puppeteer tested,” “Review loops.”

Hero copy:

```text
Build a Yellow channel app in one flow.
```

Subtitle:

```text
A Vite + React studio that uses the local Nitrolite MCP server, @yellow-org/sdk@1.2.1, and adversarial AI review loops to ship a typed, tested state-channel frontend.
```

Primary CTA:

```text
Open the studio
```

Secondary CTA:

```text
See the AI journey
```

### 14.3 Avoided patterns

Do not ship these:

- purple-blue generic SaaS gradient
- dark dashboard first viewport
- eight equal cards above the fold
- meaningless animated blobs
- “Lorem ipsum” or placeholder product copy
- unlabelled wallet buttons
- hidden error messages
- tiny mobile tap targets

### 14.4 Design tokens

Use plain CSS custom properties for robustness:

```css
:root {
  --font-display: "Space Grotesk", Inter, system-ui, sans-serif;
  --font-body: Inter, ui-sans-serif, system-ui, sans-serif;

  --color-canvas: #fff8dc;
  --color-surface: #fffdf3;
  --color-ink: #16130a;
  --color-muted: #6f674e;
  --color-yellow: #ffd400;
  --color-yellow-soft: #ffec7a;
  --color-amber: #f5a400;
  --color-line: rgba(22, 19, 10, 0.14);
  --color-success: #16794c;
  --color-danger: #b42318;

  --radius-xl: 28px;
  --radius-lg: 20px;
  --radius-md: 14px;
  --shadow-soft: 0 30px 90px rgba(22, 19, 10, 0.14);
  --max-page: 1180px;
}
```

Fonts may be loaded from Google Fonts or replaced with system fallbacks. Do not include font files in the repo unless licensing is explicitly verified.

### 14.5 Motion requirements

Motion must be purposeful:

- state timeline pulse when operation status changes
- progress sweep during signing/checkpointing
- subtle hover transitions on CTAs
- no excessive parallax
- honor `prefers-reduced-motion`

CSS requirement:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.001ms !important;
  }
}
```

### 14.6 Accessibility requirements

- All actionable elements must be keyboard reachable.
- Operation status updates must use `aria-live="polite"`.
- Error messages must be programmatically associated with the relevant control.
- Do not use color alone to indicate status.
- Minimum tap target: 44px.
- Focus rings must be visible.
- Modal/dialog usage must rely on accessible primitives or well-tested custom behavior.

---

## 15. Technical architecture

### 15.1 Stack

Use:

- Vite
- React
- TypeScript
- `@yellow-org/sdk@1.2.1`
- `viem`
- `decimal.js`
- `lucide-react` for icons, optional
- plain CSS custom properties and CSS modules or global CSS
- Puppeteer for e2e tests
- Node `node:test` for simple test runner, or Vitest if preferred

Avoid adding state-management libraries until needed. React context + reducer is enough.

### 15.2 Initial install commands

```bash
cd "$APP_DIR"

npm install @yellow-org/sdk@1.2.1 viem decimal.js lucide-react clsx
npm install -D puppeteer tsx start-server-and-test eslint prettier typescript

npm pkg set scripts.dev="vite --host 127.0.0.1"
npm pkg set scripts.build="tsc -b && vite build"
npm pkg set scripts.preview="vite preview --host 127.0.0.1"
npm pkg set scripts.typecheck="tsc --noEmit"
npm pkg set scripts.lint="eslint ."
npm pkg set scripts.format="prettier --write ."
npm pkg set scripts.check:imports="node scripts/check-imports.mjs"
npm pkg set scripts.test:e2e="start-server-and-test dev http://127.0.0.1:5173 'tsx tests/e2e/*.test.ts'"
npm pkg set scripts.verify="npm run check:imports && npm run typecheck && npm run lint && npm run build && npm run test:e2e"
```

If `npm pkg set scripts.check:imports` causes shell issues because of the colon, edit `package.json` manually.

### 15.3 Required folder structure

```text
yellow-sdk-vibe-studio/
  .github/
    workflows/
      verify.yml
  docs/
    PRD.md
    ai-journey/
      00-mcp-smoke-test.md
      01-mcp-scaffold-transfer-app.md
      02-mcp-app-session-and-session-key.md
      03-sdk-contract-table.md
      local-evidence/
      screenshots/
  public/
  scripts/
    check-imports.mjs
  src/
    app/
      App.tsx
      appReducer.ts
      appState.ts
    components/
      Hero.tsx
      McpJourneyRail.tsx
      ChannelWorkbench.tsx
      SessionLab.tsx
      ReviewLedger.tsx
      HandoffPanel.tsx
      StateTimeline.tsx
      OperationLog.tsx
      StatusBadge.tsx
    sdk/
      yellowPort.ts
      yellowLiveClient.ts
      yellowMockClient.ts
      walletSigners.ts
      sdkErrors.ts
      amount.ts
    styles/
      tokens.css
      base.css
      layout.css
    testids.ts
    main.tsx
  tests/
    e2e/
      hero.test.ts
      studio-mock-flow.test.ts
      responsive.test.ts
      review-ledger.test.ts
  REVIEW_LOG.md
  README.md
  package.json
```

### 15.4 Adapter-first architecture

The frontend must not call SDK methods directly from components. Components call a stable internal adapter interface. This makes mock mode, CI, and future SDK changes manageable.

Create `src/sdk/yellowPort.ts`:

```ts
import type Decimal from 'decimal.js';

export type YellowMode = 'mock' | 'live';

export type OperationPhase =
  | 'idle'
  | 'connecting-wallet'
  | 'creating-client'
  | 'fetching-config'
  | 'signing'
  | 'submitted-offchain'
  | 'checkpointing'
  | 'confirmed'
  | 'failed';

export interface YellowAssetSummary {
  symbol: string;
  chainId?: bigint;
  address?: string;
  decimals?: number;
  displayName?: string;
}

export interface YellowBalanceSummary {
  asset: string;
  amount: string;
  source: 'wallet' | 'channel' | 'mock';
}

export interface YellowOperationResult {
  id: string;
  method: string;
  mode: YellowMode;
  phase: OperationPhase;
  message: string;
  txHash?: string;
  stateId?: string;
  createdAt: string;
}

export interface DepositInput {
  asset: string;
  amount: Decimal;
  chainId: bigint;
}

export interface TransferInput {
  asset: string;
  amount: Decimal;
  recipient: `0x${string}`;
}

export interface YellowClientPort {
  mode: YellowMode;
  connect(): Promise<YellowOperationResult>;
  close(): Promise<void>;
  getConfig(): Promise<unknown>;
  getAssets(): Promise<YellowAssetSummary[]>;
  getBalances(): Promise<YellowBalanceSummary[]>;
  setHomeBlockchain(asset: string, chainId: bigint): Promise<YellowOperationResult>;
  deposit(input: DepositInput): Promise<YellowOperationResult>;
  checkpoint(previous: YellowOperationResult): Promise<YellowOperationResult>;
  transfer(input: TransferInput): Promise<YellowOperationResult>;
  acknowledge(): Promise<YellowOperationResult>;
  createSessionKeyDemo(): Promise<YellowOperationResult>;
  appSessionDemo(): Promise<YellowOperationResult>;
}
```

The exact return shapes from the live SDK should be abstracted into safe summaries for the UI. Do not leak raw signatures, private keys, or overly verbose RPC payloads into the default UI.

### 15.5 Live SDK client strategy

Create `src/sdk/yellowLiveClient.ts` only after MCP/type verification.

Expected pattern to verify through MCP/types before coding:

```ts
import { Client, withBlockchainRPC } from '@yellow-org/sdk';
import Decimal from 'decimal.js';
```

Frontend signer strategy:

- Use browser wallet/EIP-1193 provider for live mode.
- Use `viem` wallet/public clients where appropriate.
- Use SDK-provided signer helpers if available and verified by MCP/types.
- If the SDK examples use `ChannelDefaultSigner`, verify it exists in `@yellow-org/sdk@1.2.1` before importing.
- Do not use raw private-key `createSigners` in production browser UI. Keep `createSigners` only in docs/scripts/examples if needed.

Live client creation must be based on verified SDK signatures, likely resembling:

```ts
const client = await Client.create(
  clearnodeUrl,
  stateSigner,
  transactionSigner,
  withBlockchainRPC(chainId, rpcUrl),
);
```

But the implementation agent must confirm exact parameter order and signer types via MCP and TypeScript before committing.

### 15.6 Mock SDK client strategy

`yellowMockClient.ts` must implement the same `YellowClientPort`. It should simulate:

- wallet connection
- config fetch
- asset list
- balances
- setHomeBlockchain
- deposit
- checkpoint
- transfer
- acknowledge
- session-key demo
- app-session demo
- predictable error states

Mock mode is required for CI and Puppeteer.

Use deterministic IDs:

```ts
function mockOperation(method: string, message: string): YellowOperationResult {
  return {
    id: `mock-${method}-${Date.now()}`,
    method,
    mode: 'mock',
    phase: 'confirmed',
    message,
    createdAt: new Date().toISOString(),
  };
}
```

For deterministic tests, allow fixed clock injection:

```ts
export interface MockClock {
  now(): Date;
}
```

### 15.7 Environment variables

Create `.env.example`:

```bash
VITE_CLEARNODE_URL=wss://clearnode-sandbox.yellow.org/v1/ws
VITE_DEFAULT_CHAIN_ID=11155111
VITE_DEFAULT_ASSET=usdc
VITE_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
VITE_POLYGON_AMOY_RPC_URL=https://polygon-amoy.drpc.org
VITE_USE_MOCK_SDK=true
```

Rules:

- `.env.local` must be gitignored.
- Do not put private keys in any Vite environment variable.
- Public RPC URLs are acceptable; private RPC keys are not.

---

## 16. Functional requirements

### FR-001: Hero and product narrative

The app must display a polished hero section with:

- product headline
- subtitle
- CTAs
- animated state timeline
- proof strip
- direct link to studio section
- direct link to AI journey section

Acceptance:

- Puppeteer can find `[data-testid="hero-title"]`.
- Hero title includes “Yellow” or “channel”.
- At desktop width, hero content and visual occupy a composed two-column layout.
- At mobile width, hero stacks without horizontal overflow.

### FR-002: MCP journey rail

The app must explain the exact AI/MCP flow:

1. Clone Nitrolite.
2. Verify local MCP package.
3. Configure `.mcp.json` in app repo.
4. Ask AI to scaffold `transfer-app`.
5. Ask AI to inspect/validate SDK methods/imports.
6. Build adapter and mock mode.
7. Run Puppeteer.
8. Run adversarial reviews.

Acceptance:

- The rail is visible in the UI.
- Each step has a command or prompt snippet.
- The README points to the same steps.
- `docs/ai-journey/` contains artifacts from these steps.

### FR-003: Studio mode toggle

The app must let the user choose:

- Mock mode: no wallet required, deterministic, CI-friendly.
- Live mode: browser wallet and Clearnode sandbox.

Acceptance:

- Mock mode works with no wallet.
- Live mode refuses to proceed if no browser wallet is available and shows a clear error.
- The active mode is visible at all times.

### FR-004: Clearnode client/config panel

The app must expose a “Connect / Create Client / Fetch Config” flow.

Mock acceptance:

- Clicking “Enter mock studio” creates a mock client.
- Clicking “Fetch config” returns mocked config and logs an operation.

Live acceptance:

- Clicking “Connect wallet” obtains wallet account with user consent.
- Clicking “Create client” creates an SDK client using verified signers.
- Clicking “Fetch config” calls the SDK’s config method.
- Errors are rendered in an accessible alert.

### FR-005: Asset and chain setup

The app must show supported assets/chains from config/assets in live mode and deterministic assets in mock mode.

Required default display:

- asset: USDC or lower-case `usdc`, depending on SDK convention
- chain: Sepolia `11155111n` and/or Polygon Amoy `80002n` if supported by sandbox/config

Acceptance:

- The UI does not hardcode unsupported assets for live operations without checking config.
- If `setHomeBlockchain` is required, the UI calls it before a transfer that may create a channel.
- The app explains that home blockchain setting may be immutable per SDK behavior.

### FR-006: Deposit and checkpoint flow

The app must implement a guarded deposit flow.

Expected UX steps:

1. User chooses asset/amount/chain.
2. App validates amount using Decimal.
3. If ERC-20 allowance is needed, app checks allowance.
4. If allowance is insufficient, app prompts approval explicitly.
5. App calls `deposit`.
6. App calls or prompts `checkpoint` for the deposit result.
7. Timeline updates from signing → off-chain state → checkpointing → confirmed.

Acceptance:

- Mock mode simulates deposit and checkpoint as separate visible steps.
- Live mode must not hide approvals/checkpoints.
- Errors from approval, deposit, or checkpoint are distinguishable.

### FR-007: Transfer flow

The app must implement off-chain transfer UX.

Expected UX steps:

1. User enters recipient address and amount.
2. App validates address format and Decimal amount.
3. App calls `transfer`.
4. Timeline marks the operation as off-chain/final without forcing checkpoint for ordinary transfer.
5. App refreshes balances/operation log.

Acceptance:

- Mock transfer works in Puppeteer.
- Live transfer path exists and is guarded.
- UI explains why transfer is off-chain and fast.

### FR-008: Acknowledge flow

The app must include an acknowledge action for received states/updates.

Acceptance:

- Mock mode shows an incoming state and allows acknowledge.
- Live mode calls verified SDK method or shows no pending states.
- UI explains acknowledge in plain language.

### FR-009: Session key demo

The app must demonstrate session-key concepts safely.

Requirements:

- Session key is opt-in.
- Default demo is mock/simulation.
- Live mode must explain risks and scope before any session-key action.
- Do not persist session private key by default.
- If generated in browser, hold it in memory only unless a separate explicit persistence design is approved.

Acceptance:

- Mock demo shows “wallet prompts reduced” concept.
- The UI identifies session-key mode distinctly.
- Security review approves copy and behavior.

### FR-010: App session / App Registry / Gated Actions education

The app must include a section for v1.2-era app features.

Requirements:

- Explain app registration and gated actions.
- Show safe read-only or mock-driven flow by default.
- Any live security-token locking or app registration operation must be behind an explicit confirmation.

Acceptance:

- Users understand what changed in v1.2-era flows.
- No live irreversible action is one-click hidden.
- App session demo has mock mode test coverage.

### FR-011: AI journey documentation in UI

The UI must contain a readable “AI journey” section that answers:

- What MCP server was used?
- Which MCP tools were useful?
- What scaffold template seeded the app?
- What did the AI get right quickly?
- What did adversarial review catch?
- How can another developer repeat the process?

Acceptance:

- The UI links to README/docs filenames.
- The journey section has at least six concrete commands/prompts.
- It does not overclaim that everything was automatic if human verification was required.

### FR-012: Review ledger

The app must expose a summary of the review/fix loops.

Requirements:

- Show loop number.
- Show reviewer role.
- Show issues found.
- Show fixes made.
- Show evidence command/test result.

Acceptance:

- Puppeteer verifies the review ledger exists.
- `REVIEW_LOG.md` mirrors the same data.

---

## 17. Non-functional requirements

### NFR-001: Type safety

- `strict` TypeScript must be enabled.
- No `any` in SDK adapter unless accompanied by comment explaining SDK type limitation and a tracking TODO.
- `npm run typecheck` must pass.

### NFR-002: Import correctness

Create `scripts/check-imports.mjs`:

```js
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const forbidden = ['@layer-3/nitrolite', '@erc7824/nitrolite'];
const allowedSdk = '@yellow-org/sdk';
const exts = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (exts.has(path.extname(entry.name))) files.push(full);
  }
  return files;
}

const files = await walk(root);
let failed = false;
let foundYellow = false;

for (const file of files) {
  const text = await readFile(file, 'utf8');
  for (const bad of forbidden) {
    if (text.includes(bad)) {
      console.error(`Forbidden stale SDK import/reference ${bad} in ${path.relative(root, file)}`);
      failed = true;
    }
  }
  if (text.includes(allowedSdk)) foundYellow = true;
}

if (!foundYellow) {
  console.error(`Expected at least one ${allowedSdk} import/reference in source files.`);
  failed = true;
}

if (failed) process.exit(1);
console.log('SDK import check passed.');
```

### NFR-003: Security

- No raw private-key inputs in the production UI.
- No private keys in `.env`, `.env.example`, README, screenshots, logs, or review docs.
- Session keys must be scoped and opt-in.
- Do not log full wallet signatures by default.
- Do not perform token approvals without explicit user confirmation.
- Warn when using sandbox endpoints.

### NFR-004: Performance

- Mock-mode app should load on a modern laptop quickly.
- Avoid heavy animation libraries unless justified.
- Use CSS transitions over large JS animation loops.
- Keep initial bundle lean.

Suggested acceptance targets:

- Vite production build succeeds.
- No single component file exceeds 350 lines after first hardening pass.
- No obvious main-thread lockups during Puppeteer flows.

### NFR-005: Reliability

Every SDK operation must expose:

- idle state
- pending/signing state
- success state
- error state
- retry action or next step

### NFR-006: Maintainability

- SDK calls live in `src/sdk/`, not scattered across components.
- UI components receive state and callbacks.
- Mock and live client share `YellowClientPort`.
- README includes exact commands.
- Review log captures why decisions were made.

---

## 18. Detailed implementation phases

### Phase 0: Bootstrap evidence and constraints

Commands:

```bash
cd "$APP_DIR"
mkdir -p docs/ai-journey docs/screenshots scripts src/sdk src/components src/styles tests/e2e
cp /path/to/yellow_sdk_vibe_frontend_prd.md docs/PRD.md
```

Create first commit:

```bash
git add .
git commit -m "docs: add build-ready PRD and MCP plan"
```

### Phase 1: Pin SDK and create project baseline

Commands:

```bash
cd "$APP_DIR"
npm install @yellow-org/sdk@1.2.1 viem decimal.js lucide-react clsx
npm install -D puppeteer tsx start-server-and-test eslint prettier typescript
npm run typecheck
npm run check:imports || true
```

Fix scripts/config until:

```bash
npm run typecheck
npm run check:imports
```

pass.

Commit:

```bash
git add package.json package-lock.json scripts tsconfig*.json .gitignore
git commit -m "chore: pin yellow sdk and project tooling"
```

### Phase 2: Configure app-local MCP

Create `.mcp.example.json` with absolute path placeholder:

```json
{
  "mcpServers": {
    "github": {
      "command": "gh",
      "args": ["copilot", "mcp"]
    },
    "nitrolite": {
      "command": "npm",
      "args": [
        "--prefix",
        "/ABSOLUTE/PATH/TO/nitrolite/sdk/mcp",
        "exec",
        "--",
        "tsx",
        "/ABSOLUTE/PATH/TO/nitrolite/sdk/mcp/src/index.ts"
      ]
    }
  }
}
```

Create local `.mcp.json` from section 11.

Commit `.mcp.example.json`, not `.mcp.json`, unless team accepts local absolute paths.

```bash
git add .mcp.example.json .gitignore docs/ai-journey
git commit -m "docs: add local nitrolite mcp setup"
```

### Phase 3: Run MCP smoke/scaffold prompts

In the AI tool:

1. Run the smoke prompt.
2. Run the scaffold prompt.
3. Run the app-session prompt.
4. Run the SDK contract prompt.

Save outputs in `docs/ai-journey/`.

Commit:

```bash
git add docs/ai-journey
git commit -m "docs: capture mcp-assisted sdk research"
```

### Phase 4: Build SDK adapter and mock mode

Implement:

```text
src/sdk/yellowPort.ts
src/sdk/yellowMockClient.ts
src/sdk/yellowLiveClient.ts
src/sdk/walletSigners.ts
src/sdk/sdkErrors.ts
src/sdk/amount.ts
```

Order:

1. Define `YellowClientPort`.
2. Build mock client first.
3. Build UI using mock client.
4. Only then implement live client.
5. Run MCP checks before every live method.

Commands:

```bash
npm run typecheck
npm run check:imports
npm run build
```

Commit:

```bash
git add src/sdk scripts package.json package-lock.json
git commit -m "feat: add yellow sdk adapter and mock client"
```

### Phase 5: Build product UI

Implement components in this order:

1. `Hero.tsx`
2. `StateTimeline.tsx`
3. `McpJourneyRail.tsx`
4. `ChannelWorkbench.tsx`
5. `SessionLab.tsx`
6. `ReviewLedger.tsx`
7. `HandoffPanel.tsx`
8. `OperationLog.tsx`
9. `StatusBadge.tsx`

Add data test IDs from `src/testids.ts`:

```ts
export const testIds = {
  heroTitle: 'hero-title',
  heroPrimaryCta: 'hero-primary-cta',
  mcpJourney: 'mcp-journey',
  studio: 'studio',
  modeToggleMock: 'mode-toggle-mock',
  modeToggleLive: 'mode-toggle-live',
  connectWallet: 'connect-wallet',
  fetchConfig: 'fetch-config',
  depositAction: 'deposit-action',
  checkpointAction: 'checkpoint-action',
  transferAction: 'transfer-action',
  acknowledgeAction: 'acknowledge-action',
  sessionKeyDemo: 'session-key-demo',
  appSessionDemo: 'app-session-demo',
  operationLog: 'operation-log',
  reviewLedger: 'review-ledger',
  handoffPanel: 'handoff-panel',
};
```

Commit:

```bash
npm run typecheck
npm run build
git add src
git commit -m "feat: build yellow sdk vibe studio ui"
```

### Phase 6: Implement live SDK flow

Before coding, ask MCP:

```text
Use nitrolite MCP and installed package types. For each live operation in yellowLiveClient.ts, verify exact imports, method names, parameters, and return values for @yellow-org/sdk@1.2.1. Then inspect the code and list mismatches before editing.
```

Implement live operations behind guards:

- connect wallet
- create SDK client
- get config/assets/balances
- set home blockchain
- deposit
- checkpoint
- transfer
- acknowledge
- session key demo
- app session demo/read-only explanation

Commands:

```bash
npm run check:imports
npm run typecheck
npm run build
```

Commit:

```bash
git add src docs/ai-journey
git commit -m "feat: wire live yellow sdk flow behind guarded ui"
```

### Phase 7: Puppeteer tests

Install dependencies if not already done:

```bash
npm install -D puppeteer tsx start-server-and-test
```

Create tests in `tests/e2e/`.

Run:

```bash
npm run test:e2e
```

Commit:

```bash
git add tests package.json package-lock.json docs/ai-journey docs/screenshots
git commit -m "test: add puppeteer e2e coverage"
```

### Phase 8: Self-adversarial review loops

Run loop process in section 24 until acceptance gates pass.

Commit after each fix loop:

```bash
git add .
git commit -m "fix: address review loop N findings"
```

### Phase 9: CI and GitHub issue evidence

Create CI workflow and push:

```bash
git add .github/workflows/verify.yml
git commit -m "ci: verify build and puppeteer tests"
git push -u origin main
```

Create tracking issue using `gh api`:

```bash
cd "$APP_DIR"
jq -Rs --arg title "Build Yellow SDK Vibe Studio from PRD" \
  '{title: $title, body: .}' docs/PRD.md > /tmp/yellow-prd-issue.json

gh api --method POST "repos/$GH_LOGIN/$APP_REPO/issues" --input /tmp/yellow-prd-issue.json
```

Create review-loop issue:

```bash
jq -n \
  --arg title "Complete adversarial review/fix loops" \
  --arg body "Run Builder → SDK Auditor → UX Critic → Test Engineer → Security Reviewer loops until no critical/major findings remain. Keep REVIEW_LOG.md current." \
  '{title:$title, body:$body}' > /tmp/review-loop-issue.json

gh api --method POST "repos/$GH_LOGIN/$APP_REPO/issues" --input /tmp/review-loop-issue.json
```

---

## 19. Puppeteer testing specification

### 19.1 Test principles

- Tests run in mock mode by default.
- Tests must not require wallet extension.
- Tests must not require live Clearnode availability.
- Tests must capture screenshots for visual review.
- Tests must verify both desktop and mobile layouts.
- Tests must verify the core studio flow.

### 19.2 Required package scripts

```json
{
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "test:e2e": "start-server-and-test dev http://127.0.0.1:5173 'tsx tests/e2e/*.test.ts'",
    "test:e2e:headed": "PUPPETEER_HEADLESS=false start-server-and-test dev http://127.0.0.1:5173 'tsx tests/e2e/*.test.ts'"
  }
}
```

### 19.3 Required helper

Create `tests/e2e/helpers.ts`:

```ts
import puppeteer, { type Browser, type Page } from 'puppeteer';
import { mkdir } from 'node:fs/promises';

export const baseUrl = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:5173';
export const headless = process.env.PUPPETEER_HEADLESS !== 'false';

export async function openPage(path = '/'): Promise<{ browser: Browser; page: Page }> {
  const browser = await puppeteer.launch({
    headless,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(10_000);
  await page.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle0' });
  return { browser, page };
}

export async function screenshot(page: Page, name: string) {
  await mkdir('docs/screenshots', { recursive: true });
  await page.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: true });
}

export async function text(page: Page, selector: string): Promise<string> {
  await page.waitForSelector(selector);
  return page.$eval(selector, (el) => el.textContent?.trim() ?? '');
}
```

### 19.4 Hero test

Create `tests/e2e/hero.test.ts`:

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { openPage, screenshot, text } from './helpers';

test('hero renders a designed Yellow SDK story', async (t) => {
  const { browser, page } = await openPage('/');
  t.after(() => browser.close());

  await page.setViewport({ width: 1440, height: 1000 });
  await page.reload({ waitUntil: 'networkidle0' });

  const title = await text(page, '[data-testid="hero-title"]');
  assert.match(title, /Yellow|channel/i);

  await page.waitForSelector('[data-testid="hero-primary-cta"]');
  await page.waitForSelector('[data-testid="mcp-journey"]');
  await screenshot(page, 'hero-desktop');
});
```

### 19.5 Mock studio flow test

Create `tests/e2e/studio-mock-flow.test.ts`:

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { openPage, screenshot, text } from './helpers';

test('mock studio completes config, deposit, checkpoint, transfer, acknowledge, and session demos', async (t) => {
  const { browser, page } = await openPage('/');
  t.after(() => browser.close());

  await page.click('[data-testid="hero-primary-cta"]');
  await page.waitForSelector('[data-testid="studio"]');

  await page.click('[data-testid="mode-toggle-mock"]');
  await page.click('[data-testid="connect-wallet"]');
  await page.click('[data-testid="fetch-config"]');
  await page.click('[data-testid="deposit-action"]');
  await page.click('[data-testid="checkpoint-action"]');
  await page.click('[data-testid="transfer-action"]');
  await page.click('[data-testid="acknowledge-action"]');
  await page.click('[data-testid="session-key-demo"]');
  await page.click('[data-testid="app-session-demo"]');

  const logText = await text(page, '[data-testid="operation-log"]');
  assert.match(logText, /deposit/i);
  assert.match(logText, /checkpoint/i);
  assert.match(logText, /transfer/i);
  assert.match(logText, /acknowledge/i);
  assert.match(logText, /session/i);

  await screenshot(page, 'studio-mock-flow');
});
```

### 19.6 Responsive test

Create `tests/e2e/responsive.test.ts`:

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { openPage, screenshot } from './helpers';

const sizes = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'desktop', width: 1440, height: 1000 },
];

test('layout has no horizontal overflow across core viewports', async (t) => {
  const { browser, page } = await openPage('/');
  t.after(() => browser.close());

  for (const size of sizes) {
    await page.setViewport({ width: size.width, height: size.height });
    await page.reload({ waitUntil: 'networkidle0' });

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    assert.equal(overflow, false, `${size.name} should not overflow horizontally`);
    await screenshot(page, `responsive-${size.name}`);
  }
});
```

### 19.7 Review ledger test

Create `tests/e2e/review-ledger.test.ts`:

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { openPage, text } from './helpers';

test('review ledger explains adversarial loop evidence', async (t) => {
  const { browser, page } = await openPage('/');
  t.after(() => browser.close());

  await page.waitForSelector('[data-testid="review-ledger"]');
  const ledger = await text(page, '[data-testid="review-ledger"]');

  assert.match(ledger, /review/i);
  assert.match(ledger, /fix/i);
  assert.match(ledger, /Puppeteer|test/i);
});
```

### 19.8 Puppeteer acceptance gate

Puppeteer gate passes only if:

```bash
npm run test:e2e
```

- exits `0`
- creates screenshots in `docs/screenshots/`
- leaves no console errors, or documents known benign warnings in `REVIEW_LOG.md`

Optional improvement: add console-error capture in helper:

```ts
page.on('console', (msg) => {
  if (msg.type() === 'error') {
    throw new Error(`Browser console error: ${msg.text()}`);
  }
});
```

Use this after stabilizing dependencies to avoid noisy third-party warnings breaking early work.

---

## 20. CI workflow

Create `.github/workflows/verify.yml`:

```yaml
name: verify

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  web:
    runs-on: ubuntu-latest
    timeout-minutes: 15

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Install
        run: npm ci

      - name: Check stale SDK imports
        run: npm run check:imports

      - name: Typecheck
        run: npm run typecheck

      - name: Lint
        run: npm run lint

      - name: Build
        run: npm run build

      - name: Install Puppeteer browser
        run: npx puppeteer browsers install chrome

      - name: E2E
        run: npm run test:e2e

      - name: Upload screenshots
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: puppeteer-screenshots
          path: docs/screenshots
          if-no-files-found: ignore
```

If lint is not configured yet, either configure ESLint properly or temporarily replace lint with a deterministic command that still catches syntax issues. Do not leave `npm run lint` broken.

---

## 21. README requirements

The README must be written for an AI-assisted developer and include:

1. What the app is.
2. Why it exists.
3. Exact SDK version and why it is pinned.
4. How to clone Nitrolite locally.
5. How to configure `.mcp.json`.
6. How to run MCP prompts.
7. How to run app in mock mode.
8. How to run app in live mode.
9. How to run Puppeteer tests.
10. How review loops were conducted.
11. Safety notes about wallets/session keys/private keys.
12. Troubleshooting old imports and Clearnode config.

README skeleton:

````md
# Yellow SDK Vibe Studio

A polished React + TypeScript frontend showing how to integrate `@yellow-org/sdk@1.2.1` with the local Nitrolite MCP server and AI coding tools.

## Why this exists

This repo documents the journey from MCP-assisted scaffold to tested frontend.

## Requirements

- Node >= 20
- npm
- GitHub CLI
- local clone of `layer-3/nitrolite`
- browser wallet for live mode only

## Install

```bash
npm ci
cp .env.example .env.local
npm run dev
```

## MCP setup

```bash
export NITROLITE_DIR="$HOME/src/nitrolite"
cp .mcp.example.json .mcp.json
# Replace /ABSOLUTE/PATH/TO/nitrolite with $NITROLITE_DIR
```

## Verify

```bash
npm run verify
```

## AI journey

See `docs/ai-journey/`.

## Safety

No private keys in this frontend. Live mode uses browser wallet confirmation. Mock mode is the default for tests.
````

---

## 22. SDK correctness checklist

Before merging live SDK code, complete this checklist and paste it into `REVIEW_LOG.md`.

### 22.1 Package and import checks

- [ ] `package.json` has `"@yellow-org/sdk": "1.2.1"` or lockfile resolves exact 1.2.1.
- [ ] No source file imports `@layer-3/nitrolite`.
- [ ] No source file imports `@erc7824/nitrolite`.
- [ ] `Client` import verified by MCP/types.
- [ ] `withBlockchainRPC` import verified by MCP/types.
- [ ] Browser signer helper imports verified by MCP/types.

### 22.2 Flow checks

- [ ] Client creation uses Clearnode URL from env/config.
- [ ] Blockchain RPC configured before checkpoint/on-chain operation.
- [ ] Asset support checked before deposit/transfer.
- [ ] Home blockchain behavior is handled or explained before transfers that may create channels.
- [ ] Deposit result is checkpointed or user is explicitly guided to checkpoint.
- [ ] Transfer flow does not incorrectly force checkpoint for a normal off-chain transfer.
- [ ] Acknowledge flow exists for received states.
- [ ] Withdraw/close flows, if exposed, are checkpointed correctly.
- [ ] Session key flow is opt-in and safe.
- [ ] App session/gated action flow does not hide security-token requirements.

### 22.3 Error checks

- [ ] Wallet missing.
- [ ] Wallet rejected signature.
- [ ] Wrong network.
- [ ] Unsupported asset.
- [ ] Insufficient allowance.
- [ ] Approval failed.
- [ ] Deposit failed.
- [ ] Checkpoint failed.
- [ ] Transfer failed.
- [ ] Clearnode unavailable.
- [ ] WebSocket closed.

---

## 23. AI prompts for implementation

Use these prompts verbatim with the AI coding tool. The AI must not skip the requested files or tests.

### 23.1 Bootstrap prompt

```text
You are implementing Yellow SDK Vibe Studio in the app repo, not the upstream Nitrolite repo.

Rules:
- Use @yellow-org/sdk@1.2.1 exactly.
- Use the local nitrolite MCP server before writing SDK code.
- Do not import @layer-3/nitrolite or @erc7824/nitrolite.
- Do not ask for private keys and do not store private keys.
- Build mock mode first so Puppeteer can test without a wallet.
- Put all SDK calls behind src/sdk/yellowPort.ts.
- Follow docs/PRD.md exactly.

Start by reading docs/PRD.md, package.json, .mcp.example.json, and docs/ai-journey/*.md. Then create a precise task list and implement Phase 4 only: SDK port interface, mock client, error utilities, and amount utilities. After coding, run npm run check:imports, npm run typecheck, and npm run build. Fix failures before stopping.
```

### 23.2 Design prompt

```text
Implement the frontend layout for Yellow SDK Vibe Studio.

Use the visual thesis: “Yellow turns blockchain settlement into a fast, inspectable state machine.”

Constraints:
- No generic card dashboard above the fold.
- Full-bleed hero with strong composition.
- Warm yellow / ink / off-white visual system using CSS custom properties.
- Respect prefers-reduced-motion.
- Add data-testid attributes from src/testids.ts.
- Include sections: hero, mcp journey, studio, session lab, review ledger, handoff.
- Wire to the mock YellowClientPort first.
- Every operation must update the StateTimeline and OperationLog.

Run npm run typecheck and npm run build. Then inspect the rendered app in browser tooling and list visual issues before fixing them.
```

### 23.3 Live SDK prompt

```text
Implement live Yellow SDK integration in src/sdk/yellowLiveClient.ts.

Before editing, use nitrolite MCP and installed @yellow-org/sdk@1.2.1 types to verify every import and method signature.

Required flows:
- create Client with browser wallet signers and withBlockchainRPC
- getConfig
- getAssets
- getBalances
- setHomeBlockchain if required
- deposit
- checkpoint
- transfer
- acknowledge
- safe session key demo
- safe app session/gated action explanation or demo

Do not use raw private-key createSigners in browser production code. If createSigners is documented, mention it only in docs or scripts.

After editing, run:
- npm run check:imports
- npm run typecheck
- npm run build

Then write docs/ai-journey/live-sdk-verification.md with the MCP methods/types you verified.
```

### 23.4 Puppeteer prompt

```text
Add Puppeteer e2e tests for Yellow SDK Vibe Studio.

Tests must run in mock mode with no wallet and no live Clearnode dependency.

Required tests:
1. Hero renders with strong Yellow/channel message and desktop screenshot.
2. Mock studio completes connect/config/deposit/checkpoint/transfer/acknowledge/session/app-session flow.
3. Mobile/tablet/desktop have no horizontal overflow and produce screenshots.
4. Review ledger exists and mentions review/fix/test evidence.

Use Node's node:test and assert unless there is already a test runner. Save screenshots under docs/screenshots. Add scripts to package.json. Run npm run test:e2e and fix failures.
```

### 23.5 Self-adversarial review prompt

```text
Run an adversarial review of the current repo. You are not allowed to say “looks good” without evidence.

Review roles:
1. SDK Correctness Auditor
2. Frontend Delight Critic
3. Puppeteer/Test Engineer
4. Security/Secrets Reviewer
5. Repo/CI Maintainer
6. Basic-AI Handoff Reviewer

For each role:
- Find concrete issues.
- Assign severity: critical, major, minor, nit.
- Cite file paths and line numbers where possible.
- Say exactly how to fix each issue.
- State which command/test proves the fix.

Before SDK judgments, use nitrolite MCP to verify SDK methods/imports.

Write the review into REVIEW_LOG.md under a new loop heading. Then fix all critical and major issues. Run npm run verify. Repeat until two consecutive loops have zero critical/major findings and all tests pass.
```

---

## 24. Self-adversarial review loop specification

### 24.1 Loop overview

Each loop has five required stages:

```text
Build → Review → Fix → Verify → Record
```

The loop continues until:

- all automated checks pass, and
- all critical/major findings are fixed, and
- two consecutive review loops produce zero critical/major findings.

Minimum loops: three. Even if loop one looks green, run at least three loops because AI-generated UIs often miss hidden SDK, responsive, and testability issues.

### 24.2 Reviewer roles

#### SDK Correctness Auditor

Mandate:

- Verify all imports against MCP/types.
- Verify method calls and flow ordering.
- Check package version pinning.
- Search for stale packages.
- Inspect `yellowLiveClient.ts` and `yellowPort.ts`.

Required commands:

```bash
npm run check:imports
npm run typecheck
grep -R "@layer-3/nitrolite\|@erc7824/nitrolite" -n src package.json docs || true
npm ls @yellow-org/sdk
```

Required MCP checks:

- `lookup_method deposit`
- `lookup_method checkpoint`
- `lookup_method transfer`
- `lookup_method acknowledge`
- `lookup_type Client`
- `validate_import @yellow-org/sdk`

#### Frontend Delight Critic

Mandate:

- Compare UI against visual thesis.
- Check first viewport composition.
- Check mobile experience.
- Check copy quality.
- Check loading/error/empty/success states.
- Check if the app looks like a generic dashboard.

Required evidence:

- desktop screenshot
- mobile screenshot
- notes on spacing, hierarchy, brand presence, and interaction clarity

#### Puppeteer/Test Engineer

Mandate:

- Ensure tests are deterministic.
- Ensure no wallet/live dependency in CI.
- Ensure screenshots are produced.
- Add missing coverage for any fixed bug.

Required commands:

```bash
npm run test:e2e
ls -lah docs/screenshots
```

#### Security/Secrets Reviewer

Mandate:

- Search for secrets and private-key handling.
- Check env files.
- Check session-key safety.
- Check approval/checkpoint confirmation copy.

Required commands:

```bash
grep -R "PRIVATE_KEY\|privateKey\|seed phrase\|mnemonic\|secret" -n . \
  --exclude-dir=node_modules --exclude-dir=.git --exclude=package-lock.json || true
```

#### Repo/CI Maintainer

Mandate:

- Ensure CI runs all gates.
- Ensure README and PRD align.
- Ensure repo can be cloned fresh and run.
- Ensure GitHub issue created via `gh api`.

Required commands:

```bash
npm ci
npm run verify
gh api "repos/$GH_LOGIN/$APP_REPO" --jq '{name, owner: .owner.login, private, html_url}'
```

#### Basic-AI Handoff Reviewer

Mandate:

- Assume the next AI model is weak.
- Find ambiguous instructions.
- Find hidden prerequisites.
- Ensure README tells the exact command order.
- Ensure comments explain non-obvious SDK flows.

### 24.3 REVIEW_LOG.md format

Create `REVIEW_LOG.md`:

```md
# Review Log

## Loop 1 — YYYY-MM-DD

### Commands run

- `npm run check:imports`: pass/fail
- `npm run typecheck`: pass/fail
- `npm run build`: pass/fail
- `npm run test:e2e`: pass/fail

### SDK Correctness Auditor

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |
| critical |  |  |  |  |

### Frontend Delight Critic

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |

### Puppeteer/Test Engineer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |

### Security/Secrets Reviewer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |

### Repo/CI Maintainer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |

### Basic-AI Handoff Reviewer

| Severity | Finding | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- |

### Fix summary

- Fixed:
- Deferred with reason:
- New tests added:

### Loop result

- Critical findings remaining:
- Major findings remaining:
- Next loop required: yes/no
```

### 24.4 Severity definitions

Critical:

- wrong SDK package/import
- method call impossible to typecheck
- private-key exposure
- live action that can cost funds without confirmation
- CI cannot run
- app cannot run

Major:

- missing required flow
- broken responsive layout
- Puppeteer lacks core coverage
- misleading AI journey claims
- accessibility blocker
- unhandled SDK error class

Minor:

- copy clarity issue
- non-blocking visual polish
- missing screenshot naming consistency
- incomplete docs section

Nit:

- formatting, naming, tiny copy polish

### 24.5 Fix rules

- All critical and major findings must be fixed before the next loop is considered passing.
- Minor findings may be batched, but repeated minors become major if they harm handoff quality.
- Every fix must include a verification command or screenshot.
- Never delete a failing test to pass the loop; fix the app or adjust the test only if the test is wrong and document why.

---

## 25. Live-mode implementation cautions

### 25.1 Wallet handling

Do:

- Use browser wallet provider.
- Ask for connection explicitly.
- Show account and chain ID.
- Handle user rejection.
- Handle missing provider.

Do not:

- Ask user to paste a private key.
- Store private keys in localStorage/sessionStorage.
- Auto-approve tokens.
- Hide signatures behind vague copy.

### 25.2 Chain handling

The sandbox/references mention Sepolia and Polygon Amoy. The app should:

- show configured RPC endpoints from env
- verify asset/chain support from Clearnode config/assets
- guide users to switch network if needed
- avoid hardcoding an unsupported chain into live operations

### 25.3 Token approvals

If an ERC-20 deposit needs approval:

1. Show required allowance.
2. Show current allowance if available.
3. Ask user to approve a specific amount.
4. Wait for approval transaction.
5. Continue deposit only after approval is confirmed or user explicitly retries.

### 25.4 Session keys

Session keys must be framed as a UX optimization with risks:

- reduced wallet prompts
- scoped authority
- expiration/TTL
- revocation if SDK supports it
- memory-only demo by default

The app must not silently enable session key mode.

---

## 26. Data and state model

### 26.1 App state

Create `src/app/appState.ts`:

```ts
import type { YellowAssetSummary, YellowBalanceSummary, YellowOperationResult, YellowMode } from '../sdk/yellowPort';

export interface AppState {
  mode: YellowMode;
  connected: boolean;
  account?: `0x${string}`;
  chainId?: bigint;
  clientReady: boolean;
  selectedAsset: string;
  selectedChainId?: bigint;
  assets: YellowAssetSummary[];
  balances: YellowBalanceSummary[];
  operations: YellowOperationResult[];
  activeOperation?: YellowOperationResult;
  error?: string;
  sessionKeyEnabled: boolean;
}

export const initialAppState: AppState = {
  mode: 'mock',
  connected: false,
  clientReady: false,
  selectedAsset: 'usdc',
  assets: [],
  balances: [],
  operations: [],
  sessionKeyEnabled: false,
};
```

### 26.2 Reducer events

```ts
export type AppAction =
  | { type: 'set-mode'; mode: YellowMode }
  | { type: 'connect-start' }
  | { type: 'connect-success'; account?: `0x${string}`; chainId?: bigint }
  | { type: 'client-ready' }
  | { type: 'assets-loaded'; assets: YellowAssetSummary[] }
  | { type: 'balances-loaded'; balances: YellowBalanceSummary[] }
  | { type: 'operation-start'; operation: YellowOperationResult }
  | { type: 'operation-success'; operation: YellowOperationResult }
  | { type: 'operation-failed'; message: string; operation?: YellowOperationResult }
  | { type: 'session-key-enabled'; enabled: boolean };
```

---

## 27. Content requirements

### 27.1 MCP journey step copy

Use these labels:

1. **Clone the source of truth**  
   “The Nitrolite repo stays local, so AI can inspect SDK docs, examples, and protocol context.”

2. **Boot the local MCP**  
   “The MCP server exposes SDK methods, types, resources, prompts, and scaffold templates.”

3. **Scaffold the first pass**  
   “The AI starts from the `transfer-app` template instead of hallucinating the integration.”

4. **Validate every import**  
   “The repo rejects old package names and pins `@yellow-org/sdk@1.2.1`.”

5. **Wrap the SDK once**  
   “Components talk to `YellowClientPort`; live and mock implementations stay swappable.”

6. **Test the actual browser**  
   “Puppeteer drives the UI, captures screenshots, and checks responsive behavior.”

7. **Review, fix, repeat**  
   “Specialized AI reviewers attack SDK correctness, design quality, tests, security, and handoff clarity.”

### 27.2 Studio operation copy

Use precise verbs:

- “Create client” not “Start.”
- “Fetch config” not “Load data.”
- “Deposit signed state” and “Checkpoint on-chain.”
- “Transfer off-chain.”
- “Acknowledge received state.”
- “Enable session-key demo.”

### 27.3 Error copy examples

Wallet missing:

```text
No browser wallet was detected. Switch to Mock mode for a wallet-free walkthrough, or install/open a wallet to use Live mode.
```

Wrong network:

```text
This live flow is configured for the sandbox chain selected below. Switch your wallet network or choose another supported chain from the config panel.
```

Approval needed:

```text
This deposit needs an ERC-20 approval before the signed channel state can be checkpointed. Review the amount carefully in your wallet.
```

Checkpoint failed:

```text
The off-chain state was produced, but the checkpoint transaction failed. Keep the operation log and retry checkpoint after checking wallet/network status.
```

---

## 28. GitHub API task automation

After initial push, create structured GitHub issues through `gh api`.

```bash
cd "$APP_DIR"
mkdir -p /tmp/yellow-issues

cat > /tmp/yellow-issues/issues.jsonl <<'JSONL'
{"title":"Phase 1: Pin SDK and configure tooling","body":"Install @yellow-org/sdk@1.2.1 exactly, add stale import checks, typecheck/build scripts, and verify npm lockfile."}
{"title":"Phase 2: Local Nitrolite MCP setup","body":"Clone layer-3/nitrolite locally, verify sdk/mcp typecheck/build, create app-local .mcp.example.json, and capture MCP smoke evidence."}
{"title":"Phase 3: SDK adapter and mock client","body":"Create YellowClientPort, mock implementation, errors, amount utilities, and operation log model."}
{"title":"Phase 4: Premium frontend implementation","body":"Build hero, MCP journey, channel workbench, session lab, review ledger, and handoff panel following PRD visual constraints."}
{"title":"Phase 5: Live Yellow SDK integration","body":"Use MCP and installed types to wire Client, withBlockchainRPC, browser signers, config/assets/balances, deposit/checkpoint, transfer, acknowledge, and safe session concepts."}
{"title":"Phase 6: Puppeteer e2e tests","body":"Add mock-mode Puppeteer tests for hero, studio flow, responsive screenshots, and review ledger."}
{"title":"Phase 7: Adversarial review loops","body":"Run Builder → review → fix loops until all gates pass and REVIEW_LOG.md shows two consecutive zero-critical/major loops."}
JSONL

while read -r issue; do
  title="$(echo "$issue" | jq -r .title)"
  body="$(echo "$issue" | jq -r .body)"
  jq -n --arg title "$title" --arg body "$body" '{title:$title, body:$body}' > /tmp/yellow-issue.json
  gh api --method POST "repos/$GH_LOGIN/$APP_REPO/issues" --input /tmp/yellow-issue.json
done < /tmp/yellow-issues/issues.jsonl
```

---

## 29. Definition of done

The repo is done only when every item below is true.

### 29.1 Repo and setup

- [ ] Repo exists under Vrushali’s authenticated GitHub account.
- [ ] Repo was created using `gh api`.
- [ ] App repo is separate from local Nitrolite clone.
- [ ] README includes exact setup commands.
- [ ] `.mcp.example.json` exists.
- [ ] Local `.mcp.json` is ignored or intentionally committed with no secrets.

### 29.2 SDK

- [ ] `@yellow-org/sdk@1.2.1` installed exactly.
- [ ] `npm run check:imports` passes.
- [ ] No old SDK package imports.
- [ ] Live SDK code verified with MCP/types.
- [ ] Mock SDK code supports CI.
- [ ] Deposit/checkpoint/transfer/acknowledge flows implemented or safely guarded.
- [ ] Session/app-session section implemented safely.

### 29.3 Frontend

- [ ] Hero is premium and non-generic.
- [ ] Mobile/tablet/desktop layouts work.
- [ ] All required sections exist.
- [ ] Loading/success/error/empty states exist.
- [ ] `prefers-reduced-motion` handled.
- [ ] Accessibility basics satisfied.

### 29.4 Tests and CI

- [ ] `npm run typecheck` passes.
- [ ] `npm run lint` passes.
- [ ] `npm run build` passes.
- [ ] `npm run test:e2e` passes.
- [ ] Puppeteer screenshots saved.
- [ ] GitHub Actions workflow exists and passes.

### 29.5 Documentation and review

- [ ] `docs/PRD.md` present.
- [ ] `docs/ai-journey/` contains MCP smoke/scaffold/SDK contract artifacts.
- [ ] `REVIEW_LOG.md` contains at least three loops.
- [ ] Two consecutive loops have zero critical/major findings.
- [ ] Known limitations are documented honestly.

---

## 30. Risks and mitigations

### Risk: `@yellow-org/sdk@1.2.1` is not the npm `latest` tag

Mitigation:

- Install exact version.
- Lock package lockfile.
- Add README note.
- Add `npm ls @yellow-org/sdk` to review loop.

### Risk: stale examples mention old package names

Mitigation:

- Use MCP/types as source of truth.
- Run `check-imports` in CI.
- Search docs/source before every release.

### Risk: browser wallet live tests are flaky

Mitigation:

- CI uses mock mode.
- Live mode is manually tested and documented.
- Wallet errors are user-facing and accessible.

### Risk: Clearnode sandbox unavailable

Mitigation:

- Mock mode demonstrates full UI.
- Live mode shows connection-specific errors.
- README distinguishes mock vs live clearly.

### Risk: AI model hallucinates SDK signatures

Mitigation:

- Mandatory MCP calls.
- TypeScript strict mode.
- Method-by-method contract table.
- Adversarial SDK auditor.

### Risk: UI looks AI-generic

Mitigation:

- Visual thesis before code.
- Explicit design tokens.
- Frontend Delight Critic loop.
- Puppeteer screenshots.
- No dashboard-first viewport.

### Risk: session key implementation creates security concern

Mitigation:

- Default mock demo.
- Memory-only live behavior unless reviewed.
- Explicit scope/risk copy.
- Security reviewer required.

---

## 31. Final mega-prompt for a basic AI model

Use this as the one-shot instruction if the implementer wants to hand the project to a basic AI model.

```text
You are building Yellow SDK Vibe Studio in a new repo named yellow-sdk-vibe-studio under Vrushali's authenticated GitHub account. Follow docs/PRD.md exactly.

Critical rules:
1. The app repo is separate from the local Nitrolite clone.
2. Use gh api to create/read/update GitHub repo/issues.
3. Clone https://github.com/layer-3/nitrolite locally and use its sdk/mcp server.
4. Configure app-local MCP with absolute paths to the local Nitrolite sdk/mcp server.
5. Use @yellow-org/sdk@1.2.1 exactly. Do not use @latest.
6. Never import @layer-3/nitrolite or @erc7824/nitrolite.
7. Do not request or store private keys in the frontend.
8. Build mock mode first, then live mode.
9. Put all SDK calls behind src/sdk/yellowPort.ts.
10. Use Puppeteer tests in mock mode.
11. Run adversarial review/fix loops until no critical/major findings remain.

Command order:
- Verify gh authenticated account with gh api user --jq .login.
- Clone or update $HOME/src/nitrolite.
- Run npm install, npm run typecheck, npm run build in $HOME/src/nitrolite/sdk/mcp.
- Create GitHub repo with gh api --method POST /user/repos.
- Scaffold Vite React TS app.
- Install @yellow-org/sdk@1.2.1, viem, decimal.js, puppeteer, tsx, start-server-and-test.
- Create .mcp.example.json and local .mcp.json pointing to local Nitrolite MCP.
- Ask MCP to explain concepts, validate imports, lookup methods, and scaffold transfer-app/app-session references.
- Save MCP outputs in docs/ai-journey.
- Implement YellowClientPort, mock client, live client, wallet signers, errors, amount utilities.
- Implement premium UI sections: hero, MCP journey, studio, session lab, review ledger, handoff.
- Add test IDs exactly as in PRD.
- Add Puppeteer tests for hero, mock studio flow, responsiveness, review ledger.
- Add CI workflow.
- Run npm run verify.
- Run adversarial review prompt. Fix critical/major issues. Repeat until at least three loops are done and two consecutive loops have zero critical/major findings.
- Push to origin main.
- Create GitHub issues from PRD with gh api.

When using the SDK, do not guess. Use nitrolite MCP and installed TypeScript types. Before committing live SDK code, verify Client, withBlockchainRPC, signer helpers, deposit, checkpoint, transfer, acknowledge, session-key, and app-session method signatures.

Design standard:
The first viewport must be poster-like and memorable, not a generic dashboard. Use warm Yellow brand energy, off-white canvas, ink typography, state-machine visualization, purposeful motion, responsive layout, and accessible controls.

Testing standard:
CI must pass npm run check:imports, npm run typecheck, npm run lint, npm run build, and npm run test:e2e. Puppeteer must create screenshots in docs/screenshots.

Documentation standard:
README must explain the MCP journey, SDK pinning, mock/live modes, Puppeteer tests, review loops, and safety. REVIEW_LOG.md must record every review/fix loop.
```

---

## 32. Source anchors for future maintainers

Use these public source areas for re-verification:

- OpenAI Developers article: “Designing delightful frontends with GPT-5.4”
- GitHub repo: `layer-3/nitrolite`
- Nitrolite root `.mcp.json`
- Nitrolite `sdk/mcp` README and package.json
- Nitrolite `sdk/ts` README and example app
- Yellow docs: `@yellow-org/sdk` getting started, API reference, configuration, examples
- Nitrolite v1.2 release notes for app registry/gated actions/sandbox context
- GitHub CLI docs for `gh api`
- Puppeteer docs

