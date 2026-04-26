# Local SDK Verification

This file records the exact local evidence that guided the Yellow SDK integration.

## Package verification

Command run:

```powershell
npm view @yellow-org/sdk@1.2.1 version dist-tags --json
```

Observed result:

- version `1.2.1`
- dist-tags included `latest: 1.2.0`
- implication: install `@yellow-org/sdk@1.2.1` exactly and do not trust `latest`

## GitHub account and repo verification

Command run:

```powershell
gh api user --jq .login
```

Observed login:

- `ramavrush1971-lgtm`

The app repo was then created under that account with `gh api`, not with `gh repo create`.

## Local Nitrolite verification

Local clone path:

- `C:/Users/sonta/OneDrive/Documents/yellow_app/nitrolite`

Observed clone revision during implementation:

- `d715b5fc`

Commands run:

```powershell
npm ci --prefix nitrolite/sdk/mcp
npm run typecheck --prefix nitrolite/sdk/mcp
npm run build --prefix nitrolite/sdk/mcp
```

Observed result:

- install passed
- typecheck passed
- build passed

## Nitrolite MCP evidence

The local MCP server source in `nitrolite/sdk/mcp/src/index.ts` exposed these tool names during source inspection:

- `lookup_method`
- `lookup_type`
- `search_api`
- `get_rpc_method`
- `lookup_rpc_method`
- `validate_import`
- `explain_concept`
- `scaffold_project`

This was useful even though the route was not directly callable in the Codex session, because it confirmed the intended AI-assisted workflow from the Nitrolite side.

## Installed SDK evidence used in the app

The installed `@yellow-org/sdk@1.2.1` package was inspected before wiring the live adapter. The app implementation was based on the local package surface rather than memory.

Confirmed exports and patterns used:

- `Client`
- `withBlockchainRPC`
- `ChannelDefaultSigner`
- `ChannelSessionKeyStateSigner`
- `getChannelSessionKeyAuthMetadataHashV1`

Confirmed high-level client methods used or referenced by the app:

- `getConfig`
- `getAssets`
- `getBalances`
- `setHomeBlockchain`
- `checkTokenAllowance`
- `approveToken`
- `deposit`
- `checkpoint`
- `transfer`
- `acknowledge`
- `getLastChannelKeyStates`
- `signChannelSessionKeyState`
- `submitChannelSessionKeyState`

## Example files consulted

These local Nitrolite files informed the implementation:

- `sdk/ts/README.md`
- `sdk/ts/examples/example-app/src/walletSigners.ts`
- `sdk/ts/examples/example-app`
- `sdk/ts/examples/app_sessions`

## How that evidence shaped the code

- The UI talks to `YellowClientPort` instead of importing SDK methods directly.
- The live adapter in `src/sdk/yellowLiveClient.ts` uses exact verified method names.
- The signer layer in `src/sdk/walletSigners.ts` mirrors the browser-wallet direction seen in the example app.
- Mock mode in `src/sdk/yellowMockClient.ts` keeps CI deterministic while following the same user-facing flow order.
