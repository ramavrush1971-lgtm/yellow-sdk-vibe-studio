import type {
  OperationPhase,
  YellowAllowanceSummary,
  YellowAssetSummary,
  YellowBalanceSummary,
  YellowConfigSummary,
  YellowMode,
  YellowOperationResult,
  YellowRuntimeSnapshot,
} from '../sdk/yellowPort'

export interface AppState {
  mode: YellowMode
  connected: boolean
  account?: `0x${string}`
  chainId?: bigint
  clientReady: boolean
  selectedAsset: string
  selectedChainId?: bigint
  assets: YellowAssetSummary[]
  balances: YellowBalanceSummary[]
  operations: YellowOperationResult[]
  activeOperation?: YellowOperationResult
  error?: string
  sessionKeyEnabled: boolean
  config?: YellowConfigSummary
  allowance?: YellowAllowanceSummary
  phase?: OperationPhase
}

export const initialAppState: AppState = {
  mode: 'mock',
  connected: false,
  clientReady: false,
  selectedAsset: 'usdc',
  selectedChainId: 80002n,
  assets: [],
  balances: [],
  operations: [],
  sessionKeyEnabled: false,
}

export type AppAction =
  | { type: 'set-mode'; mode: YellowMode }
  | { type: 'hydrate'; snapshot: YellowRuntimeSnapshot }
  | { type: 'assets-loaded'; assets: YellowAssetSummary[] }
  | { type: 'balances-loaded'; balances: YellowBalanceSummary[] }
  | { type: 'config-loaded'; config: YellowConfigSummary }
  | { type: 'allowance-loaded'; allowance: YellowAllowanceSummary }
  | { type: 'set-selected-asset'; asset: string }
  | { type: 'set-selected-chain'; chainId: bigint }
  | { type: 'operation-start'; operation: YellowOperationResult }
  | { type: 'operation-success'; operation: YellowOperationResult }
  | { type: 'operation-failed'; operation: YellowOperationResult }
  | { type: 'clear-error' }
