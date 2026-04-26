import type Decimal from 'decimal.js'

export type YellowMode = 'mock' | 'live'

export type OperationPhase =
  | 'idle'
  | 'connecting-wallet'
  | 'creating-client'
  | 'fetching-config'
  | 'signing'
  | 'submitted-offchain'
  | 'checkpointing'
  | 'confirmed'
  | 'failed'

export interface YellowAssetSummary {
  symbol: string
  chainId?: bigint
  address?: string
  decimals?: number
  displayName?: string
}

export interface YellowBalanceSummary {
  asset: string
  amount: string
  source: 'wallet' | 'channel' | 'mock'
}

export interface YellowConfigSummary {
  nodeUrl: string
  nodeAddress?: string
  nodeVersion?: string
  supportedSigValidators: number[]
  blockchains: Array<{
    id: bigint
    name: string
    channelHubAddress: string
    lockingContractAddress?: string
  }>
  gatedActions: Array<{
    action: string
    allowance: string
    used: string
  }>
  inspectionNote: string
}

export interface YellowAllowanceSummary {
  asset: string
  chainId: bigint
  required: string
  current?: string
  status: 'sufficient' | 'approval-needed' | 'unavailable'
}

export interface YellowOperationResult {
  id: string
  method: string
  mode: YellowMode
  phase: OperationPhase
  message: string
  txHash?: string
  stateId?: string
  asset?: string
  detail?: string
  createdAt: string
}

export interface YellowRuntimeSnapshot {
  mode: YellowMode
  connected: boolean
  clientReady: boolean
  account?: `0x${string}`
  chainId?: bigint
  sessionKeyEnabled: boolean
  nodeUrl: string
}

export interface DepositInput {
  asset: string
  amount: Decimal
  chainId: bigint
}

export interface TransferInput {
  asset: string
  amount: Decimal
  recipient: `0x${string}`
}

let operationCounter = 0

export function makeOperation(
  method: string,
  mode: YellowMode,
  phase: OperationPhase,
  message: string,
  extra: Partial<YellowOperationResult> = {},
): YellowOperationResult {
  operationCounter += 1
  return {
    id: `yellow-op-${operationCounter}`,
    method,
    mode,
    phase,
    message,
    createdAt: new Date().toISOString(),
    ...extra,
  }
}

export interface YellowClientPort {
  mode: YellowMode
  connect(): Promise<YellowOperationResult>
  close(): Promise<void>
  snapshot(): YellowRuntimeSnapshot
  getConfig(): Promise<YellowConfigSummary>
  getAssets(): Promise<YellowAssetSummary[]>
  getBalances(): Promise<YellowBalanceSummary[]>
  inspectAllowance(asset: string, chainId: bigint, amount: Decimal): Promise<YellowAllowanceSummary>
  approve(input: DepositInput): Promise<YellowOperationResult>
  setHomeBlockchain(asset: string, chainId: bigint): Promise<YellowOperationResult>
  deposit(input: DepositInput): Promise<YellowOperationResult>
  checkpoint(previous: YellowOperationResult): Promise<YellowOperationResult>
  transfer(input: TransferInput): Promise<YellowOperationResult>
  acknowledge(): Promise<YellowOperationResult>
  createSessionKeyDemo(): Promise<YellowOperationResult>
  appSessionDemo(): Promise<YellowOperationResult>
}
