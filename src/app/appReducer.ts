import { initialAppState, type AppAction, type AppState } from './appState'

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'set-mode':
      return {
        ...initialAppState,
        mode: action.mode,
      }
    case 'hydrate':
      return {
        ...state,
        mode: action.snapshot.mode,
        connected: action.snapshot.connected,
        clientReady: action.snapshot.clientReady,
        account: action.snapshot.account,
        chainId: action.snapshot.chainId ?? state.chainId,
        sessionKeyEnabled: action.snapshot.sessionKeyEnabled,
      }
    case 'assets-loaded':
      return {
        ...state,
        assets: action.assets,
        selectedAsset:
          action.assets.find((asset) => asset.symbol === state.selectedAsset)?.symbol ??
          action.assets[0]?.symbol ??
          state.selectedAsset,
      }
    case 'balances-loaded':
      return {
        ...state,
        balances: action.balances,
      }
    case 'config-loaded':
      return {
        ...state,
        config: action.config,
      }
    case 'allowance-loaded':
      return {
        ...state,
        allowance: action.allowance,
      }
    case 'set-selected-asset':
      return {
        ...state,
        selectedAsset: action.asset,
      }
    case 'set-selected-chain':
      return {
        ...state,
        selectedChainId: action.chainId,
      }
    case 'operation-start':
      return {
        ...state,
        activeOperation: action.operation,
        phase: action.operation.phase,
        error: undefined,
      }
    case 'operation-success':
      return {
        ...state,
        activeOperation: undefined,
        phase: action.operation.phase,
        operations: [action.operation, ...state.operations].slice(0, 18),
        error: undefined,
      }
    case 'operation-failed':
      return {
        ...state,
        activeOperation: undefined,
        phase: action.operation.phase,
        operations: [action.operation, ...state.operations].slice(0, 18),
        error: action.operation.message,
      }
    case 'clear-error':
      return {
        ...state,
        error: undefined,
      }
    default:
      return state
  }
}
