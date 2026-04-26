import StatusBadge from './StatusBadge'
import OperationLog from './OperationLog'
import type { AppState } from '../app/appState'
import type { YellowOperationResult } from '../sdk/yellowPort'
import { testIds } from '../testids'

interface ChannelWorkbenchProps {
  state: AppState
  amount: string
  recipient: `0x${string}`
  modeSwitchPending: boolean
  onAmountChange(value: string): void
  onRecipientChange(value: `0x${string}`): void
  onModeChange(mode: 'mock' | 'live'): void
  onAssetChange(asset: string): void
  onChainChange(chainId: bigint): void
  onConnect(): void
  onFetchConfig(): void
  onSetHomeBlockchain(): void
  onInspectAllowance(): void
  onApprove(): void
  onDeposit(): void
  onCheckpoint(): void
  onTransfer(): void
  onAcknowledge(): void
  checkpointTarget?: YellowOperationResult
}

export default function ChannelWorkbench({
  state,
  amount,
  recipient,
  modeSwitchPending,
  onAmountChange,
  onRecipientChange,
  onModeChange,
  onAssetChange,
  onChainChange,
  onConnect,
  onFetchConfig,
  onSetHomeBlockchain,
  onInspectAllowance,
  onApprove,
  onDeposit,
  onCheckpoint,
  onTransfer,
  onAcknowledge,
  checkpointTarget,
}: ChannelWorkbenchProps) {
  const canOperate = state.clientReady
  const availableChains = state.config?.blockchains ?? []
  const selectedChainLabel =
    availableChains.find((chain) => chain.id === state.selectedChainId)?.name ?? state.selectedChainId?.toString()

  return (
    <section className="panel studio-panel" data-testid={testIds.studio} id="studio">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Channel Workbench</p>
          <h3>Every Yellow action gets a visible state.</h3>
        </div>
        <StatusBadge phase={state.phase} />
      </div>

      <div className="mode-switcher">
        <button
          className={`mode-pill ${state.mode === 'mock' ? 'mode-pill-active' : ''}`}
          data-testid={testIds.modeToggleMock}
          disabled={modeSwitchPending}
          onClick={() => onModeChange('mock')}
        >
          Mock mode
        </button>
        <button
          className={`mode-pill ${state.mode === 'live' ? 'mode-pill-active' : ''}`}
          data-testid={testIds.modeToggleLive}
          disabled={modeSwitchPending}
          onClick={() => onModeChange('live')}
        >
          Live mode
        </button>
      </div>

      <div className="studio-grid">
        <div className="studio-controls">
          <div className="control-row">
            <button
              className="button button-primary"
              data-testid={testIds.connectWallet}
              disabled={modeSwitchPending}
              onClick={onConnect}
            >
              {state.mode === 'mock' ? 'Create client' : 'Connect wallet'}
            </button>
            <button
              className="button button-secondary"
              data-testid={testIds.fetchConfig}
              disabled={modeSwitchPending}
              onClick={onFetchConfig}
            >
              Fetch config
            </button>
          </div>

          <div className="field-grid">
            <label className="field">
              <span>Asset</span>
              <select value={state.selectedAsset} onChange={(event) => onAssetChange(event.target.value)}>
                {state.assets.length === 0 ? <option value="usdc">USDC</option> : null}
                {state.assets.map((asset) => (
                  <option key={`${asset.symbol}-${asset.chainId?.toString() ?? 'default'}`} value={asset.symbol}>
                    {asset.displayName ?? asset.symbol.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Chain</span>
              <select
                value={state.selectedChainId?.toString() ?? ''}
                onChange={(event) => onChainChange(BigInt(event.target.value))}
              >
                {availableChains.length === 0 && state.selectedChainId ? (
                  <option value={state.selectedChainId.toString()}>{state.selectedChainId.toString()}</option>
                ) : null}
                {availableChains.map((blockchain) => (
                  <option key={blockchain.id.toString()} value={blockchain.id.toString()}>
                    {blockchain.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Amount</span>
              <input onChange={(event) => onAmountChange(event.target.value)} value={amount} />
            </label>

            <label className="field field-wide">
              <span>Recipient</span>
              <input onChange={(event) => onRecipientChange(event.target.value as `0x${string}`)} value={recipient} />
            </label>
          </div>

          <div className="inline-actions">
            <button className="button button-ghost" disabled={!canOperate} onClick={onSetHomeBlockchain}>
              Pin home chain
            </button>
            <button className="button button-ghost" disabled={!canOperate} onClick={onInspectAllowance}>
              Inspect allowance
            </button>
            <button className="button button-ghost" disabled={!canOperate} onClick={onApprove}>
              Approve token
            </button>
          </div>

          <div className="action-grid">
            <button
              className="button button-secondary"
              data-testid={testIds.depositAction}
              disabled={!canOperate}
              onClick={onDeposit}
            >
              Deposit signed state
            </button>
            <button
              className="button button-secondary"
              data-testid={testIds.checkpointAction}
              disabled={!canOperate || !checkpointTarget}
              onClick={onCheckpoint}
            >
              Checkpoint on-chain
            </button>
            <button
              className="button button-secondary"
              data-testid={testIds.transferAction}
              disabled={!canOperate}
              onClick={onTransfer}
            >
              Transfer off-chain
            </button>
            <button
              className="button button-secondary"
              data-testid={testIds.acknowledgeAction}
              disabled={!canOperate}
              onClick={onAcknowledge}
            >
              Acknowledge received state
            </button>
          </div>

          {state.error ? <p className="error-banner">{state.error}</p> : null}
        </div>

        <aside className="studio-inspector">
          <div className="metric-grid">
            <article className="metric-card">
              <p className="metric-label">Account</p>
              <p className="metric-value">
                {state.account ? `${state.account.slice(0, 8)}...${state.account.slice(-4)}` : 'Not connected'}
              </p>
            </article>
            <article className="metric-card">
              <p className="metric-label">Chain</p>
              <p className="metric-value">{selectedChainLabel ?? 'Choose a chain'}</p>
            </article>
            <article className="metric-card">
              <p className="metric-label">Session</p>
              <p className="metric-value">{state.sessionKeyEnabled ? 'Scoped key active' : 'Wallet-only'}</p>
            </article>
          </div>

          <article className="inspector-card">
            <h4>Node inspection</h4>
            {state.config ? (
              <>
                <p>{state.config.inspectionNote}</p>
                <ul>
                  <li>{state.config.blockchains.length} configured blockchains</li>
                  <li>{state.config.supportedSigValidators.length} supported signature validators</li>
                  <li>{state.config.gatedActions.length} gated action entries</li>
                </ul>
              </>
            ) : (
              <p>Fetch config to inspect the node, assets, and gated action surfaces from the current Yellow client.</p>
            )}
          </article>

          <article className="inspector-card">
            <h4>Allowance watch</h4>
            {state.allowance ? (
              <>
                <p>
                  Required: <strong>{state.allowance.required}</strong>
                </p>
                <p>
                  Current: <strong>{state.allowance.current ?? 'Unavailable'}</strong>
                </p>
                <p>Status: {state.allowance.status}</p>
              </>
            ) : (
              <p>Inspect allowance before live ERC-20 deposits so approvals stay explicit.</p>
            )}
          </article>

          <article className="inspector-card">
            <h4>Balances</h4>
            {state.balances.length === 0 ? (
              <p>Fetch config to populate balances for the current account.</p>
            ) : (
              <ul className="balance-list">
                {state.balances.map((balance) => (
                  <li key={`${balance.asset}-${balance.source}`}>
                    <span>{balance.asset.toUpperCase()}</span>
                    <span>{balance.amount}</span>
                    <small>{balance.source}</small>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </aside>
      </div>

      <OperationLog activeOperation={state.activeOperation} operations={state.operations} />
    </section>
  )
}
