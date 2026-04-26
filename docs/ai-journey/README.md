# AI Journey

This folder records the implementation path that was actually used to build `yellow-sdk-vibe-studio`.

## Why this exists

The PRD asked for an honest, repeatable record of how AI and local tooling helped with the Yellow SDK integration. This folder is the working trail for that requirement.

## Local sources consulted

- PRD source: `C:/Users/sonta/OneDrive/Documents/yellow_app/yellow_sdk_vibe_frontend_prd.md`
- Local Nitrolite clone: `C:/Users/sonta/OneDrive/Documents/yellow_app/nitrolite`
- Nitrolite MCP config: `C:/Users/sonta/OneDrive/Documents/yellow_app/nitrolite/.mcp.json`
- Nitrolite MCP server entry: `C:/Users/sonta/OneDrive/Documents/yellow_app/nitrolite/sdk/mcp/src/index.ts`
- Nitrolite TS SDK README: `C:/Users/sonta/OneDrive/Documents/yellow_app/nitrolite/sdk/ts/README.md`
- Nitrolite example app signer reference: `C:/Users/sonta/OneDrive/Documents/yellow_app/nitrolite/sdk/ts/examples/example-app/src/walletSigners.ts`
- Installed SDK package: `C:/Users/sonta/OneDrive/Documents/yellow_app/yellow-sdk-vibe-studio/node_modules/@yellow-org/sdk`

## Workflow summary

1. Read the PRD end to end and extract hard requirements, constraints, and acceptance gates.
2. Verify the GitHub account and create the app repo with `gh api`.
3. Clone Nitrolite locally and verify that `sdk/mcp` could install, typecheck, and build.
4. Verify `@yellow-org/sdk@1.2.1` from npm before writing code, because the PRD explicitly warned that `latest` was not the target version.
5. Inspect installed SDK types and Nitrolite examples before wiring any live client methods.
6. Build the app behind an adapter boundary so the UI only depends on `YellowClientPort`, not on raw SDK calls.
7. Build a deterministic mock mode first, then add a guarded live mode.
8. Add mock-mode Puppeteer tests and fix the real issues those tests surfaced.
9. Commit and push in coherent slices so the repo history stays reviewable.

## Important honesty note

The PRD expected a local Nitrolite MCP-guided workflow. In this Codex session, the Nitrolite MCP server source was available locally and was built successfully, but the Nitrolite MCP route itself was not directly exposed as a callable tool in the session. The fallback was direct local source inspection plus installed type inspection. That fallback is documented here instead of being hidden.

## Useful companion files

- [local-sdk-verification.md](/C:/Users/sonta/OneDrive/Documents/yellow_app/yellow-sdk-vibe-studio/docs/ai-journey/local-sdk-verification.md)
- [discrepancies.md](/C:/Users/sonta/OneDrive/Documents/yellow_app/yellow-sdk-vibe-studio/docs/ai-journey/discrepancies.md)

## Current scope status

Covered so far:

- local Nitrolite repo verification
- exact SDK package verification
- mock and live adapter design
- import hygiene guard
- mock-mode browser tests
- screenshot evidence

Still open for final handoff:

- manual live-wallet walkthrough notes
- `gh api` issue creation record
- final repo-complete acceptance audit against every PRD checkbox
