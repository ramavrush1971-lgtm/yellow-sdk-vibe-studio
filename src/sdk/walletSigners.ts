import type { WalletClient } from 'viem'
import type { Address, Hex } from 'viem'

export class BrowserWalletStateSigner {
  private readonly walletClient: WalletClient

  constructor(walletClient: WalletClient) {
    this.walletClient = walletClient
  }

  getAddress(): Address {
    if (!this.walletClient.account?.address) {
      throw new Error('Wallet client has no connected account.')
    }

    return this.walletClient.account.address
  }

  async signMessage(hash: Hex): Promise<Hex> {
    if (!this.walletClient.account) {
      throw new Error('Wallet client has no account for signing.')
    }

    return this.walletClient.signMessage({
      account: this.walletClient.account,
      message: { raw: hash },
    })
  }
}

export class BrowserWalletTransactionSigner {
  private readonly walletClient: WalletClient
  private readonly chainId: bigint

  constructor(
    walletClient: WalletClient,
    chainId: bigint,
  ) {
    this.walletClient = walletClient
    this.chainId = chainId
  }

  getAddress(): Address {
    if (!this.walletClient.account?.address) {
      throw new Error('Wallet client has no connected account.')
    }

    return this.walletClient.account.address
  }

  async sendTransaction(): Promise<Hex> {
    throw new Error('Yellow Studio delegates live transactions to the configured blockchain client.')
  }

  async signMessage(message: { raw: Hex }): Promise<Hex> {
    return this.signRaw(message.raw)
  }

  async signPersonalMessage(hash: Hex): Promise<Hex> {
    if (!this.walletClient.account) {
      throw new Error('Wallet client has no account for signing.')
    }

    return this.walletClient.signMessage({
      account: this.walletClient.account,
      message: { raw: hash },
    })
  }

  async signRaw(hash: Hex): Promise<Hex> {
    if (!this.walletClient.account) {
      throw new Error('Wallet client has no account for signing.')
    }

    return this.walletClient.signTypedData({
      account: this.walletClient.account,
      domain: {
        name: 'Yellow Studio',
        version: '1',
        chainId: Number(this.chainId || 1n),
      },
      types: {
        Message: [{ name: 'data', type: 'bytes32' }],
      },
      primaryType: 'Message',
      message: {
        data: hash,
      },
    })
  }
}

declare global {
  interface Window {
    ethereum?: {
      request(args: { method: string; params?: unknown[] }): Promise<unknown>
      on?(event: string, listener: (...args: unknown[]) => void): void
      removeListener?(event: string, listener: (...args: unknown[]) => void): void
    }
  }
}
