import { useEffect, useReducer, useRef, useState } from 'react'
import type { ReviewLoopSummary } from '../components/ReviewLedger'
import ChannelWorkbench from '../components/ChannelWorkbench'
import HandoffPanel from '../components/HandoffPanel'
import Hero from '../components/Hero'
import McpJourneyRail from '../components/McpJourneyRail'
import ReviewLedger from '../components/ReviewLedger'
import SessionLab from '../components/SessionLab'
import { getLiveRpcOverview } from '../sdk/liveRpcOverview'
import { parseAmount } from '../sdk/amount'
import { asErrorMessage } from '../sdk/sdkErrors'
import { YellowMockClient } from '../sdk/yellowMockClient'
import { makeOperation, type YellowClientPort, type YellowMode, type YellowOperationResult } from '../sdk/yellowPort'
import { appReducer } from './appReducer'
import { initialAppState } from './appState'

const reviewLoops: ReviewLoopSummary[] = [
  {
    title: 'SDK correctness review',
    objective: 'Verify the live adapter against installed 1.2.1 types and the local Nitrolite source before trusting any method name.',
    findings: [
      'The local example README still reflected a legacy package namespace.',
      'Browser signer behavior needed to stay adapter-only so components never call the SDK directly.',
    ],
    fixes: [
      'Pinned @yellow-org/sdk@1.2.1 exactly and added a hard import guard.',
      'Wrapped live and mock behavior behind YellowClientPort before building the UI.',
    ],
    verification: 'npm run check:imports && npm run typecheck',
  },
  {
    title: 'UX and responsive review',
    objective: 'Make the first viewport feel poster-like on desktop without breaking mobile rhythm.',
    findings: [
      'The starter scaffold had no narrative hierarchy and looked like a generic framework landing page.',
      'Operation details needed a durable log instead of toast-only feedback.',
    ],
    fixes: [
      'Rebuilt the app around a hero poster, MCP rail, workbench, session lab, and review ledger.',
      'Added a persistent operation log and responsive panel layout for tablet and mobile.',
    ],
    verification: 'npm run build && npm run test:e2e',
  },
  {
    title: 'Testing and handoff review',
    objective: 'Ensure a weaker model or a fresh teammate can reproduce the flow without guessing.',
    findings: [
      'Selectors needed to be explicit and tied back to the PRD.',
      'The repo needed exact commands, exact paths, and exact docs destinations.',
    ],
    fixes: [
      'Added the PRD-specified data-testid map and deterministic mock flow buttons.',
      'Prepared a handoff panel, AI journey docs area, and a review-first repo structure.',
    ],
    verification: 'npm run verify',
  },
]

const repoUrl = 'https://github.com/ramavrush1971-lgtm/yellow-sdk-vibe-studio'
const appPath = 'C:/Users/sonta/OneDrive/Documents/yellow_app/yellow-sdk-vibe-studio'
const nitrolitePath = 'C:/Users/sonta/OneDrive/Documents/yellow_app/nitrolite'

async function loadPort(mode: YellowMode): Promise<YellowClientPort> {
  if (mode === 'mock') {
    return new YellowMockClient()
  }

  const { YellowLiveClient } = await import('../sdk/yellowLiveClient')
  return new YellowLiveClient()
}

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialAppState)
  const [amount, setAmount] = useState('42.00')
  const [recipient, setRecipient] = useState<`0x${string}`>('0x1111111111111111111111111111111111111111')
  const [modeSwitchPending, setModeSwitchPending] = useState(false)
  const portRef = useRef<YellowClientPort>(new YellowMockClient())

  useEffect(() => {
    dispatch({ type: 'hydrate', snapshot: portRef.current.snapshot() })
  }, [])

  useEffect(() => {
    return () => {
      void portRef.current.close()
    }
  }, [])

  async function refreshBalances() {
    if (!portRef.current.snapshot().clientReady) {
      return
    }

    try {
      const balances = await portRef.current.getBalances()
      dispatch({ type: 'balances-loaded', balances })
    } catch {
      // keep the latest successful balance view
    }
  }

  async function runPortAction(
    method: string,
    phase: YellowOperationResult['phase'],
    pendingMessage: string,
    action: () => Promise<YellowOperationResult>,
  ) {
    const pending = makeOperation(method, portRef.current.mode, phase, pendingMessage)
    dispatch({ type: 'operation-start', operation: pending })

    try {
      const result = await action()
      dispatch({ type: 'operation-success', operation: result })
      dispatch({ type: 'hydrate', snapshot: portRef.current.snapshot() })
      return result
    } catch (error) {
      const failed = makeOperation(method, portRef.current.mode, 'failed', asErrorMessage(error))
      dispatch({ type: 'operation-failed', operation: failed })
      dispatch({ type: 'hydrate', snapshot: portRef.current.snapshot() })
      return undefined
    }
  }

  async function handleModeChange(mode: YellowMode) {
    if (modeSwitchPending || (state.mode === mode && portRef.current.mode === mode)) {
      return
    }

    setModeSwitchPending(true)

    try {
      const nextPort = await loadPort(mode)
      await portRef.current.close()
      portRef.current = nextPort
      dispatch({ type: 'set-mode', mode })
      dispatch({ type: 'hydrate', snapshot: portRef.current.snapshot() })
    } catch (error) {
      const failed = makeOperation('switchMode', state.mode, 'failed', asErrorMessage(error))
      dispatch({ type: 'operation-failed', operation: failed })
    } finally {
      setModeSwitchPending(false)
    }
  }

  async function handleConnect() {
    await runPortAction('connect', 'connecting-wallet', 'Connecting wallet and creating the Yellow client...', () =>
      portRef.current.connect(),
    )
  }

  async function handleFetchConfig() {
    await runPortAction(
      'getConfig',
      'fetching-config',
      'Fetching config, assets, and balances from the current Yellow client...',
      async () => {
        const [config, assets, balances] = await Promise.all([
          portRef.current.getConfig(),
          portRef.current.getAssets(),
          portRef.current.getBalances(),
        ])

        dispatch({ type: 'config-loaded', config })
        dispatch({ type: 'assets-loaded', assets })
        dispatch({ type: 'balances-loaded', balances })

        const defaultChain = assets.find((asset) => asset.symbol === state.selectedAsset)?.chainId ?? assets[0]?.chainId
        if (defaultChain) {
          dispatch({ type: 'set-selected-chain', chainId: defaultChain })
        }

        return makeOperation('getConfig', portRef.current.mode, 'confirmed', 'Fetched Yellow config, assets, and balances.', {
          detail: `${config.blockchains.length} blockchains and ${assets.length} assets are now ready for the studio.`,
        })
      },
    )
  }

  async function handleSetHomeBlockchain() {
    const chainId = state.selectedChainId ?? 80002n
    await runPortAction('setHomeBlockchain', 'signing', 'Setting the home blockchain for the selected asset...', () =>
      portRef.current.setHomeBlockchain(state.selectedAsset, chainId),
    )
  }

  async function handleInspectAllowance() {
    const chainId = state.selectedChainId ?? 80002n
    const parsedAmount = parseAmount(amount)
    await runPortAction(
      'inspectAllowance',
      'fetching-config',
      'Inspecting the current token allowance...',
      async () => {
        const allowance = await portRef.current.inspectAllowance(state.selectedAsset, chainId, parsedAmount)
        dispatch({ type: 'allowance-loaded', allowance })
        return makeOperation('inspectAllowance', portRef.current.mode, 'confirmed', `Allowance check finished for ${state.selectedAsset.toUpperCase()}.`, {
          detail: `Required ${allowance.required}; current ${allowance.current ?? 'unavailable'}.`,
        })
      },
    )
  }

  async function handleApprove() {
    const chainId = state.selectedChainId ?? 80002n
    const parsedAmount = parseAmount(amount)
    await runPortAction('approveToken', 'signing', 'Submitting an explicit ERC-20 approval...', () =>
      portRef.current.approve({
        asset: state.selectedAsset,
        amount: parsedAmount,
        chainId,
      }),
    )
  }

  async function handleDeposit() {
    const chainId = state.selectedChainId ?? 80002n
    const parsedAmount = parseAmount(amount)
    const result = await runPortAction('deposit', 'signing', 'Preparing the off-chain deposit state...', () =>
      portRef.current.deposit({
        asset: state.selectedAsset,
        amount: parsedAmount,
        chainId,
      }),
    )
    if (result) {
      await refreshBalances()
    }
  }

  async function handleCheckpoint() {
    const checkpointTarget = state.operations.find((operation) => operation.method === 'deposit' && operation.stateId)
    if (!checkpointTarget) {
      throw new Error('Create a signed deposit state before checkpointing.')
    }

    await runPortAction('checkpoint', 'checkpointing', 'Submitting the latest signed state on-chain...', () =>
      portRef.current.checkpoint(checkpointTarget),
    )
  }

  async function handleTransfer() {
    const parsedAmount = parseAmount(amount)
    const result = await runPortAction('transfer', 'signing', 'Preparing the off-chain transfer state...', () =>
      portRef.current.transfer({
        asset: state.selectedAsset,
        amount: parsedAmount,
        recipient,
      }),
    )
    if (result) {
      await refreshBalances()
    }
  }

  async function handleAcknowledge() {
    await runPortAction('acknowledge', 'signing', 'Acknowledging the latest received state...', () =>
      portRef.current.acknowledge(),
    )
  }

  async function handleSessionKeyDemo() {
    await runPortAction('createSessionKeyDemo', 'signing', 'Creating a scoped session-key demo...', () =>
      portRef.current.createSessionKeyDemo(),
    )
  }

  async function handleAppSessionDemo() {
    await runPortAction('appSessionDemo', 'fetching-config', 'Preparing the app-session blueprint...', () =>
      portRef.current.appSessionDemo(),
    )
  }

  function jumpToStudio() {
    document.getElementById('studio')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  const commands = ['npm ci', 'npm run dev', 'npm run verify', 'npm run test:e2e']
  const paths = [appPath, nitrolitePath, `${appPath}/docs/ai-journey`, `${appPath}/tests/e2e`]
  const liveRpcLines = getLiveRpcOverview()
  const checkpointTarget = state.operations.find((operation) => operation.method === 'deposit' && operation.stateId)

  return (
    <div className="page-shell">
      <div className="page-frame">
        <Hero mode={state.mode} onPrimaryCta={jumpToStudio} operations={state.operations} />

        <div className="page-grid">
          <McpJourneyRail />
          <div className="page-stack">
            <ChannelWorkbench
              amount={amount}
              checkpointTarget={checkpointTarget}
              modeSwitchPending={modeSwitchPending}
              onAcknowledge={handleAcknowledge}
              onAmountChange={setAmount}
              onApprove={handleApprove}
              onAssetChange={(asset) => dispatch({ type: 'set-selected-asset', asset })}
              onChainChange={(chainId) => dispatch({ type: 'set-selected-chain', chainId })}
              onConnect={handleConnect}
              onDeposit={handleDeposit}
              onFetchConfig={handleFetchConfig}
              onInspectAllowance={handleInspectAllowance}
              onModeChange={handleModeChange}
              onRecipientChange={setRecipient}
              onSetHomeBlockchain={handleSetHomeBlockchain}
              onTransfer={handleTransfer}
              onCheckpoint={handleCheckpoint}
              recipient={recipient}
              state={state}
            />

            <SessionLab
              mode={state.mode}
              onAppSessionDemo={handleAppSessionDemo}
              onSessionKeyDemo={handleSessionKeyDemo}
              sessionKeyEnabled={state.sessionKeyEnabled}
            />

            <section className="panel rpc-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">Live RPC Map</p>
                  <h3>Manual live-mode inputs stay visible.</h3>
                </div>
              </div>
              <ul className="rpc-list">
                {liveRpcLines.map((rpc) => (
                  <li key={rpc.id.toString()}>
                    <span>{rpc.name}</span>
                    <code>{rpc.url}</code>
                  </li>
                ))}
              </ul>
            </section>

            <ReviewLedger loops={reviewLoops} />
            <HandoffPanel commands={commands} paths={paths} repoUrl={repoUrl} />
          </div>
        </div>
      </div>
    </div>
  )
}
