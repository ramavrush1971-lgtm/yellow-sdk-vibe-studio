export const DEFAULT_YELLOW_NODE_URL =
  import.meta.env.VITE_YELLOW_NODE_URL ?? 'wss://clearnode-sandbox.yellow.org/v1/ws'

export const LIVE_RPCS = [
  {
    id: 11155111n,
    name: 'Sepolia',
    url: import.meta.env.VITE_YELLOW_SEPOLIA_RPC_URL ?? 'https://ethereum-sepolia-rpc.publicnode.com',
  },
  {
    id: 80002n,
    name: 'Polygon Amoy',
    url: import.meta.env.VITE_YELLOW_AMOY_RPC_URL ?? 'https://polygon-amoy-bor-rpc.publicnode.com',
  },
] as const

export function getLiveRpcOverview() {
  return LIVE_RPCS.map((entry) => ({
    id: entry.id,
    name: entry.name,
    url: entry.url,
  }))
}
