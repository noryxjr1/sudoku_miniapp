'use client'
import { ReactNode } from 'react'
import { WagmiConfig, createConfig, http } from 'wagmi'
import { baseSepolia } from 'wagmi/chains'
import { injected } from 'wagmi/connectors'
import { coinbaseWallet } from 'wagmi/connectors'
import { farcasterMiniApp } from '@farcaster/miniapp-wagmi-connector'

const config = createConfig({
  chains: [baseSepolia],
  transports: {
    [baseSepolia.id]: http(process.env.NEXT_PUBLIC_BASE_SEPOLIA_RPC || undefined),
  },
  connectors: [
    farcasterMiniApp(),
    coinbaseWallet({
      appName: 'Sudoku Mini',
      preference: { options: 'eoaOnly' },
    }),
    injected({ shimDisconnect: true }),
  ],
})

export function Web3Provider({ children }: { children: ReactNode }) {
  return <WagmiConfig config={config}>{children}</WagmiConfig>
}
