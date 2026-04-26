# Discrepancies And Fallbacks

This file records places where the PRD, the environment, or local sources did not line up perfectly.

## 1. `@yellow-org/sdk@1.2.1` was not npm `latest`

PRD expectation:

- the app must use `@yellow-org/sdk@1.2.1`

Observed locally:

- npm still reported `latest: 1.2.0`
- `1.2.1` existed under a non-default dist-tag

Decision:

- pin `@yellow-org/sdk@1.2.1` exactly in `package.json`
- add `scripts/check-imports.mjs` so stale imports fail fast

## 2. Nitrolite MCP was locally present but not directly callable in this Codex session

PRD expectation:

- use the local Nitrolite MCP server heavily

Observed locally:

- the Nitrolite repo and MCP server source were available
- `sdk/mcp` installed, typechecked, and built successfully
- the Codex tool surface did not expose a Nitrolite MCP route directly in this session

Fallback used:

- inspect `nitrolite/.mcp.json`
- inspect `nitrolite/sdk/mcp/src/index.ts`
- inspect Nitrolite TypeScript examples and installed SDK types directly

Why this was acceptable:

- the PRD explicitly allowed direct local source inspection as fallback if the MCP route was unavailable

## 3. Local Nitrolite material still showed legacy package names in some places

PRD warning:

- older Nitrolite material may still mention stale package namespaces

Observed locally:

- example and README material still reflected older naming in at least part of the local source tree

Decision:

- trust installed `@yellow-org/sdk@1.2.1` types over stale example text
- add a repo guard against `@layer-3/nitrolite` and `@erc7824/nitrolite`

## 4. Windows PowerShell execution policy blocked `npm`

Observed locally:

- `npm.ps1` was blocked by PowerShell execution policy during verification

Fallback used:

- use `npm.cmd` for verification commands in this environment

Impact:

- no product code change was required
- the issue only affected local command invocation

## 5. The first E2E runner configuration was unstable

Observed locally:

- `node --test tests/e2e/*.test.ts` hung when the Puppeteer tests were run together
- using `networkidle0` on the Vite dev server also made each test slower than needed

Fix applied:

- force E2E serialization with `--test-concurrency=1`
- switch page load waits from `networkidle0` to `domcontentloaded`

Impact:

- mock-mode Puppeteer tests now pass reliably in the local environment

## 6. The live adapter was too eager for the mock-first path

Observed locally:

- the initial bundle pulled in the live adapter and Yellow SDK even when the app started in mock mode

Fix applied:

- move shared RPC constants into `src/sdk/liveRpcOverview.ts`
- lazy-load `YellowLiveClient` only when the user switches to live mode

Impact:

- the default mock-first experience and test path stay lighter
