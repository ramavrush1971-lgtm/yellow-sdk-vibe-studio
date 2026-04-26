import {
  ChannelDefaultSigner,
  ChannelSessionKeyStateSigner,
  Client,
  getChannelSessionKeyAuthMetadataHashV1,
  withBlockchainRPC,
  type Asset,
  type ChannelSessionKeyStateV1,
} from '@yellow-org/sdk'
import Decimal from 'decimal.js'
import { createWalletClient, custom } from 'viem'
import type { Address, WalletClient } from 'viem'
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts'
import { formatAmount } from './amount'
import { DEFAULT_YELLOW_NODE_URL, LIVE_RPCS } from './liveRpcOverview'
import { YellowStudioError } from './sdkErrors'
import {
  makeOperation,
  type DepositInput,
  type TransferInput,
  type YellowAllowanceSummary,
  type YellowBalanceSummary,
  type YellowClientPort,
  type YellowConfigSummary,
  type YellowOperationResult,
  type YellowRuntimeSnapshot,
} from './yellowPort'
import { BrowserWalletStateSigner, BrowserWalletTransactionSigner } from './walletSigners'

export class YellowLiveClient implements YellowClientPort {
  mode = 'live' as const

  private walletClient?: WalletClient
  private client?: Client
  private account?: `0x${string}`
  private chainId?: bigint
  private sessionKeyEnabled = false
  private nodeUrl = DEFAULT_YELLOW_NODE_URL
  private lastAsset = 'usdc'
  private cachedAssets?: Asset[]

  snapshot(): YellowRuntimeSnapshot {
    return {
      mode: this.mode,
      connected: Boolean(this.walletClient && this.account),
      clientReady: Boolean(this.client),
      account: this.account,
      chainId: this.chainId,
      sessionKeyEnabled: this.sessionKeyEnabled,
      nodeUrl: this.nodeUrl,
    }
  }

  async connect() {
    if (!window.ethereum) {
      throw new YellowStudioError(
        'wallet-missing',
        'No browser wallet was detected. Switch to Mock mode for a wallet-free walkthrough, or install/open a wallet to use Live mode.',
      )
    }

    const requestedAccounts = (await window.ethereum.request({
      method: 'eth_requestAccounts',
    })) as string[]

    if (!requestedAccounts?.[0]) {
      throw new YellowStudioError('wallet-empty', 'A wallet account must be available before Yellow can create a client.')
    }

    const chainHex = (await window.ethereum.request({
      method: 'eth_chainId',
    })) as string

    this.account = requestedAccounts[0] as `0x${string}`
    this.chainId = BigInt(chainHex)
    this.walletClient = createWalletClient({
      account: this.account,
      transport: custom(window.ethereum),
    })
    this.client = await this.buildClient()

    return makeOperation(
      'connect',
      this.mode,
      'confirmed',
      `Live wallet connected for ${this.account.slice(0, 8)}... and Yellow client created.`,
      {
        detail: 'Live mode uses the browser-wallet adapter pattern verified against the Nitrolite example app and installed SDK types.',
      },
    )
  }

  async close() {
    await this.client?.close()
    this.client = undefined
  }

  async getConfig(): Promise<YellowConfigSummary> {
    const client = this.requireClient()
    const [config, allowances] = await Promise.all([
      client.getConfig(),
      this.account ? client.getActionAllowances(this.account).catch(() => []) : Promise.resolve([]),
    ])

    return {
      nodeUrl: this.nodeUrl,
      nodeAddress: config.nodeAddress,
      nodeVersion: config.nodeVersion,
      supportedSigValidators: config.supportedSigValidators,
      blockchains: config.blockchains.map((blockchain) => ({
        id: blockchain.id,
        name: blockchain.name,
        channelHubAddress: blockchain.channelHubAddress,
        lockingContractAddress: blockchain.lockingContractAddress,
      })),
      gatedActions: allowances.map((entry) => ({
        action: entry.gatedAction,
        allowance: entry.allowance.toString(),
        used: entry.used.toString(),
      })),
      inspectionNote:
        'This live summary comes from a real Yellow client using browser-wallet signers, while app-session execution stays read-only until multi-party approvals are present.',
    }
  }

  async getAssets() {
    const client = this.requireClient()
    this.cachedAssets = await client.getAssets()
    return this.cachedAssets.map((asset) => {
      const primaryToken =
        asset.tokens.find((token) => token.blockchainId === asset.suggestedBlockchainId) ?? asset.tokens[0]
      return {
        symbol: asset.symbol.toLowerCase(),
        chainId: primaryToken?.blockchainId ?? asset.suggestedBlockchainId,
        address: primaryToken?.address,
        decimals: asset.decimals,
        displayName: asset.name,
      }
    })
  }

  async getBalances() {
    const client = this.requireClient()
    const account = this.requireAccount()
    const balances = await client.getBalances(account)
    return balances.map((entry) => ({
      asset: entry.asset.toLowerCase(),
      amount: formatAmount(entry.balance, 4),
      source: 'channel' as const,
    })) satisfies YellowBalanceSummary[]
  }

  async inspectAllowance(asset: string, chainId: bigint, amount: Decimal): Promise<YellowAllowanceSummary> {
    const client = this.requireClient()
    const account = this.requireAccount()
    const sdkAsset = await this.findAsset(asset, chainId)
    const token = sdkAsset.tokens.find((entry) => entry.blockchainId === chainId) ?? sdkAsset.tokens[0]

    if (!token?.address) {
      return {
        asset,
        chainId,
        required: formatAmount(amount, 4),
        status: 'unavailable',
      }
    }

    const rawAllowance = await client.checkTokenAllowance(chainId, token.address, account)
    const divisor = new Decimal(10).pow(token.decimals)
    const current = new Decimal(rawAllowance.toString()).div(divisor)

    return {
      asset,
      chainId,
      required: formatAmount(amount, 4),
      current: formatAmount(current, 4),
      status: current.greaterThanOrEqualTo(amount) ? 'sufficient' : 'approval-needed',
    }
  }

  async approve(input: DepositInput) {
    const client = this.requireClient()
    this.lastAsset = input.asset
    const txHash = await client.approveToken(input.chainId, input.asset, input.amount)

    return makeOperation(
      'approveToken',
      this.mode,
      'confirmed',
      `Approval submitted for ${formatAmount(input.amount, 4)} ${input.asset.toUpperCase()}.`,
      {
        asset: input.asset,
        txHash,
      },
    )
  }

  async setHomeBlockchain(asset: string, chainId: bigint) {
    const client = this.requireClient()
    await client.setHomeBlockchain(asset, chainId)
    this.chainId = chainId
    this.lastAsset = asset
    return makeOperation(
      'setHomeBlockchain',
      this.mode,
      'confirmed',
      `${asset.toUpperCase()} is now pinned to chain ${chainId.toString()} for live transfers.`,
      { asset },
    )
  }

  async deposit(input: DepositInput) {
    const client = this.requireClient()
    this.lastAsset = input.asset
    this.chainId = input.chainId
    await client.setHomeBlockchain(input.asset, input.chainId)
    const state = await client.deposit(input.chainId, input.asset, input.amount)
    return makeOperation(
      'deposit',
      this.mode,
      'submitted-offchain',
      `Signed a Yellow deposit state for ${formatAmount(input.amount, 4)} ${input.asset.toUpperCase()}.`,
      {
        asset: input.asset,
        stateId: state.id,
        detail: `State version ${state.version.toString()} is co-signed off-chain and ready for checkpoint.`,
      },
    )
  }

  async checkpoint(previous: YellowOperationResult) {
    const client = this.requireClient()
    const asset = previous.asset ?? this.lastAsset
    const txHash = await client.checkpoint(asset)
    return makeOperation('checkpoint', this.mode, 'confirmed', `Checkpoint confirmed on-chain for ${asset.toUpperCase()}.`, {
      asset,
      stateId: previous.stateId,
      txHash,
    })
  }

  async transfer(input: TransferInput) {
    const client = this.requireClient()
    this.lastAsset = input.asset
    const state = await client.transfer(input.recipient, input.asset, input.amount)
    return makeOperation(
      'transfer',
      this.mode,
      'submitted-offchain',
      `Transferred ${formatAmount(input.amount, 4)} ${input.asset.toUpperCase()} to ${input.recipient.slice(0, 8)}...`,
      {
        asset: input.asset,
        stateId: state.id,
        detail: 'Transfers remain off-chain unless the receiving side later needs a checkpoint or dispute action.',
      },
    )
  }

  async acknowledge() {
    const client = this.requireClient()
    const state = await client.acknowledge(this.lastAsset)
    return makeOperation('acknowledge', this.mode, 'confirmed', `Acknowledged the latest received state for ${this.lastAsset.toUpperCase()}.`, {
      asset: this.lastAsset,
      stateId: state.id,
    })
  }

  async createSessionKeyDemo() {
    const client = this.requireClient()
    const account = this.requireAccount()
    const sessionKeyPrivate = generatePrivateKey()
    const sessionAccount = privateKeyToAccount(sessionKeyPrivate)
    const expiresAt = BigInt(Math.floor(Date.now() / 1000) + 60 * 60 * 2)
    const assets = [this.lastAsset]
    const existingStates = await client.getLastChannelKeyStates(account, sessionAccount.address as `0x${string}`)
    const version = existingStates[0] ? BigInt(existingStates[0].version) + 1n : 1n

    const state: ChannelSessionKeyStateV1 = {
      user_address: account,
      session_key: sessionAccount.address as `0x${string}`,
      version: version.toString(),
      assets,
      expires_at: expiresAt.toString(),
      user_sig: '0x',
    }

    state.user_sig = await client.signChannelSessionKeyState(state)
    await client.submitChannelSessionKeyState(state)

    const metadataHash = getChannelSessionKeyAuthMetadataHashV1(version, assets, expiresAt)
    this.sessionKeyEnabled = true
    this.client = await this.buildClient(
      new ChannelSessionKeyStateSigner(sessionKeyPrivate, account, metadataHash, state.user_sig as `0x${string}`),
    )

    return makeOperation(
      'createSessionKeyDemo',
      this.mode,
      'confirmed',
      'Session-key signing is enabled in memory for the active asset scope.',
      {
        asset: this.lastAsset,
        detail: `The session key expires at ${new Date(Number(expiresAt) * 1000).toISOString()} and was never stored outside memory.`,
      },
    )
  }

  async appSessionDemo() {
    this.requireClient()
    return makeOperation(
      'appSessionDemo',
      this.mode,
      'confirmed',
      'Prepared the live app-session blueprint without submitting irreversible multi-party actions.',
      {
        asset: this.lastAsset,
        detail:
          'Use the Nitrolite app_sessions lifecycle example and docs/ai-journey/live-sdk-verification.md when owner approval, quorum signatures, and deposits are ready.',
      },
    )
  }

  private async buildClient(stateSignerOverride?: ChannelDefaultSigner | ChannelSessionKeyStateSigner) {
    if (!this.walletClient || !this.account) {
      throw new YellowStudioError('wallet-missing', 'A connected wallet is required before Yellow can create a live client.')
    }

    const stateSigner =
      stateSignerOverride ?? new ChannelDefaultSigner(new BrowserWalletStateSigner(this.walletClient))
    const txSigner = new BrowserWalletTransactionSigner(this.walletClient, this.chainId ?? 1n)

    return Client.create(
      this.nodeUrl,
      stateSigner,
      txSigner,
      ...LIVE_RPCS.map((rpc) => withBlockchainRPC(rpc.id, rpc.url)),
    )
  }

  private async findAsset(symbol: string, chainId: bigint) {
    const assets = this.cachedAssets ?? (await this.requireClient().getAssets())
    const asset =
      assets.find((entry) => {
        if (entry.symbol.toLowerCase() !== symbol.toLowerCase()) {
          return false
        }

        return entry.tokens.some((token) => token.blockchainId === chainId)
      }) ?? assets.find((entry) => entry.symbol.toLowerCase() === symbol.toLowerCase())

    if (!asset) {
      throw new YellowStudioError('asset-missing', `The live node does not expose ${symbol.toUpperCase()} on the selected chain.`)
    }

    return asset
  }

  private requireClient() {
    if (!this.client) {
      throw new YellowStudioError('client-missing', 'Create the live Yellow client first.')
    }

    return this.client
  }

  private requireAccount() {
    if (!this.account) {
      throw new YellowStudioError('account-missing', 'Connect a wallet before running live Yellow operations.')
    }

    return this.account as Address
  }
}
