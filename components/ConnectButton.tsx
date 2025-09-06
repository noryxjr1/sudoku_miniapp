'use client'
import {
  useConnect,
  useDisconnect,
  useAccount,
  useChainId,
  useSwitchChain,
  type Connector,
} from 'wagmi'

const BASE_SEPOLIA = 84532 as const

function errorMessage(e: unknown): string {
  if (!e) return ''
  if (typeof e === 'object' && e !== null && 'shortMessage' in e) {
    const m = (e as { shortMessage?: unknown }).shortMessage
    if (typeof m === 'string') return m
  }
  if (e instanceof Error) return e.message
  return String(e)
}

export function ConnectButton() {
  const { connectors, connect, isPending, error, variables } = useConnect()
  const { disconnect } = useDisconnect()
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { switchChain } = useSwitchChain()

  if (isConnected) {
    const needSwitch = chainId !== BASE_SEPOLIA
    return (
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span>Connected: {address?.slice(0, 6)}…{address?.slice(-4)}</span>
        {needSwitch && (
          <button onClick={() => switchChain({ chainId: BASE_SEPOLIA })}>
            Switch to Base Sepolia
          </button>
        )}
        <button onClick={() => disconnect()}>Disconnect</button>
      </div>
    )
  }

  const farcaster = connectors.find((c: Connector) => c.id === 'farcasterMiniApp')
  const cbw = connectors.find((c: Connector) =>
    c.id === 'coinbaseWallet' || c.id === 'coinbaseWalletSDK' || /coinbase/i.test(c.name)
  )

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      {farcaster && (
        <button onClick={() => connect({ connector: farcaster })}>
          Connect with Farcaster
        </button>
      )}
      {cbw && (
        <button onClick={() => connect({ connector: cbw })}>
          Connect Base Wallet
        </button>
      )}
      <span>
        {isPending
          ? `Connecting${variables?.connector ? `: ${variables.connector.name}` : '…'}`
          : ''}
      </span>
      {error && <span style={{ color: 'crimson' }}>{errorMessage(error)}</span>}
    </div>
  )
}
