import Decimal from 'decimal.js'
import { formatAmount } from './amount'
import { YellowStudioError } from './sdkErrors'
import type {
  DepositInput,
  TransferInput,
  YellowAllowanceSummary,
  YellowBalanceSummary,
  YellowClientPort,
  YellowConfigSummary,
  YellowOperationResult,
  YellowRuntimeSnapshot,
  YellowAssetSummary,
} from './yellowPort'
import { makeOperation } from './yellowPort'

const mockAssets: YellowAssetSummary[] = [
  {
    symbol: 'usdc',
    chainId: 80002n,
    address: '0x1111111111111111111111111111111111111111',
    decimals: 6,
    displayName: 'USD Coin',
  },
  {
    symbol: 'eth',
    chainId: 11155111n,
    address: '0x0000000000000000000000000000000000000000',
    decimals: 18,
    displayName: 'Sepolia ETH',
  },
  {
    symbol: 'weth',
    chainId: 11155111n,
    address: '0x2222222222222222222222222222222222222222',
    decimals: 18,
    displayName: 'Wrapped ETH',
  },
]

function wait(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export class YellowMockClient implements YellowClientPort {
  mode = 'mock' as const

  private connected = false
  private clientReady = false
  private sessionKeyEnabled = false
  private account = '0xF4A1A43C6244C4d7CBaa4c3d3c3310b12f7f3c10' as `0x${string}`
  private chainId = 80002n
  private nodeUrl = 'mock://yellow-vibe-studio'
  private lastAsset = 'usdc'
  private stateVersion = 7
  private balances = new Map<string, { wallet: Decimal; channel: Decimal }>([
    ['usdc', { wallet: new Decimal(540), channel: new Decimal(120) }],
    ['eth', { wallet: new Decimal(1.82), channel: new Decimal(0.12) }],
    ['weth', { wallet: new Decimal(0.9), channel: new Decimal(0) }],
  ])

  snapshot(): YellowRuntimeSnapshot {
    return {
      mode: this.mode,
      connected: this.connected,
      clientReady: this.clientReady,
      account: this.connected ? this.account : undefined,
      chainId: this.connected ? this.chainId : undefined,
      sessionKeyEnabled: this.sessionKeyEnabled,
      nodeUrl: this.nodeUrl,
    }
  }

  async connect() {
    await wait(260)
    this.connected = true
    this.clientReady = true
    return makeOperation('connect', this.mode, 'confirmed', 'Mock wallet connected and studio client created.', {
      detail: 'Deterministic mode keeps CI stable while still exercising the full Yellow flow.',
    })
  }

  async close() {
    this.connected = false
    this.clientReady = false
  }

  async getConfig(): Promise<YellowConfigSummary> {
    this.ensureConnected()
    await wait(180)
    return {
      nodeUrl: this.nodeUrl,
      nodeAddress: '0xC1EArn0De000000000000000000000000000000',
      nodeVersion: 'mock-v1.2.1',
      supportedSigValidators: [0, 1],
      blockchains: [
        {
          id: 11155111n,
          name: 'Sepolia',
          channelHubAddress: '0x3333333333333333333333333333333333333333',
        },
        {
          id: 80002n,
          name: 'Polygon Amoy',
          channelHubAddress: '0x4444444444444444444444444444444444444444',
          lockingContractAddress: '0x5555555555555555555555555555555555555555',
        },
      ],
      gatedActions: [
        {
          action: 'app-session:create',
          allowance: '3 per hour',
          used: '1',
        },
        {
          action: 'security-token:lock',
          allowance: 'manual review',
          used: '0',
        },
      ],
      inspectionNote:
        'Mock mode mirrors the v1.2-era sandbox shape so Puppeteer can verify the full studio without a wallet popup.',
    }
  }

  async getAssets() {
    this.ensureConnected()
    await wait(120)
    return mockAssets
  }

  async getBalances() {
    this.ensureConnected()
    await wait(120)
    return Array.from(this.balances.entries()).flatMap(([asset, value]) => [
      { asset, amount: formatAmount(value.wallet, 2), source: 'mock' as const },
      { asset, amount: formatAmount(value.channel, 2), source: 'channel' as const },
    ]) as YellowBalanceSummary[]
  }

  async inspectAllowance(asset: string, chainId: bigint, amount: Decimal): Promise<YellowAllowanceSummary> {
    this.ensureConnected()
    await wait(80)
    return {
      asset,
      chainId,
      required: formatAmount(amount, 2),
      current: formatAmount(amount.plus(50), 2),
      status: 'sufficient',
    }
  }

  async approve(input: DepositInput) {
    this.ensureConnected()
    await wait(220)
    return makeOperation(
      'approveToken',
      this.mode,
      'confirmed',
      `Mock approval recorded for ${formatAmount(input.amount, 2)} ${input.asset.toUpperCase()}.`,
      {
        asset: input.asset,
        txHash: '0xmockapprove0000000000000000000000000000000000000000000000000001',
      },
    )
  }

  async setHomeBlockchain(asset: string, chainId: bigint) {
    this.ensureConnected()
    await wait(120)
    this.lastAsset = asset
    this.chainId = chainId
    return makeOperation(
      'setHomeBlockchain',
      this.mode,
      'confirmed',
      `${asset.toUpperCase()} now points at home chain ${chainId.toString()}.`,
      { asset },
    )
  }

  async deposit(input: DepositInput) {
    this.ensureConnected()
    await wait(250)
    const balances = this.getBalancePair(input.asset)
    if (balances.wallet.lt(input.amount)) {
      throw new YellowStudioError('mock-insufficient-wallet', 'Mock wallet balance is too low for that deposit.')
    }

    balances.wallet = balances.wallet.minus(input.amount)
    balances.channel = balances.channel.plus(input.amount)
    this.chainId = input.chainId
    this.lastAsset = input.asset
    this.stateVersion += 1

    return makeOperation(
      'deposit',
      this.mode,
      'submitted-offchain',
      `Deposit signed for ${formatAmount(input.amount, 2)} ${input.asset.toUpperCase()}.`,
      {
        asset: input.asset,
        stateId: `mock-state-${this.stateVersion}`,
        detail: 'The mock flow produces a co-signed state first, then waits for a separate checkpoint.',
      },
    )
  }

  async checkpoint(previous: YellowOperationResult) {
    this.ensureConnected()
    await wait(210)
    if (!previous.stateId) {
      throw new YellowStudioError('mock-missing-state', 'Checkpoint needs a prior signed state from deposit or close.')
    }

    return makeOperation(
      'checkpoint',
      this.mode,
      'confirmed',
      `Checkpoint confirmed for ${previous.asset?.toUpperCase() ?? this.lastAsset.toUpperCase()}.`,
      {
        asset: previous.asset ?? this.lastAsset,
        stateId: previous.stateId,
        txHash: '0xmockcheckpoint00000000000000000000000000000000000000000000000001',
      },
    )
  }

  async transfer(input: TransferInput) {
    this.ensureConnected()
    await wait(190)
    const balances = this.getBalancePair(input.asset)
    if (balances.channel.lt(input.amount)) {
      throw new YellowStudioError('mock-insufficient-channel', 'Channel balance is too low for that off-chain transfer.')
    }

    balances.channel = balances.channel.minus(input.amount)
    this.lastAsset = input.asset
    this.stateVersion += 1

    return makeOperation(
      'transfer',
      this.mode,
      'submitted-offchain',
      `Transfer queued to ${input.recipient.slice(0, 8)}… for ${formatAmount(input.amount, 2)} ${input.asset.toUpperCase()}.`,
      {
        asset: input.asset,
        stateId: `mock-state-${this.stateVersion}`,
      },
    )
  }

  async acknowledge() {
    this.ensureConnected()
    await wait(120)
    return makeOperation('acknowledge', this.mode, 'confirmed', `Received state acknowledged for ${this.lastAsset.toUpperCase()}.`, {
      asset: this.lastAsset,
    })
  }

  async createSessionKeyDemo() {
    this.ensureConnected()
    await wait(150)
    this.sessionKeyEnabled = true
    return makeOperation('createSessionKeyDemo', this.mode, 'confirmed', 'Session-key demo enabled in memory with a 2-hour scope.', {
      asset: this.lastAsset,
      detail: 'The mock session key never leaves memory, which keeps CI deterministic and safe.',
    })
  }

  async appSessionDemo() {
    this.ensureConnected()
    await wait(150)
    return makeOperation('appSessionDemo', this.mode, 'confirmed', 'App-session blueprint prepared with owner approval and rebalance notes.', {
      asset: this.lastAsset,
      detail: 'The studio shows how app sessions depend on app registry metadata, quorum signatures, and explicit approvals.',
    })
  }

  private ensureConnected() {
    if (!this.connected || !this.clientReady) {
      throw new YellowStudioError('mock-not-connected', 'Create the mock client before requesting Yellow operations.')
    }
  }

  private getBalancePair(asset: string) {
    const pair = this.balances.get(asset)
    if (!pair) {
      throw new YellowStudioError('mock-asset-missing', `Mock asset ${asset} is not available.`)
    }

    return pair
  }
}
