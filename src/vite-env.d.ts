/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_YELLOW_NODE_URL?: string
  readonly VITE_YELLOW_SEPOLIA_RPC_URL?: string
  readonly VITE_YELLOW_AMOY_RPC_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
