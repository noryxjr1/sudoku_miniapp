## Providers

### Web3Provider
- Path: `app/providers/wagmi.tsx`
- Export: `export function Web3Provider({ children })`
- Sets up `WagmiConfig` with chains/connectors:
  - Chain: `baseSepolia`
  - Transport: `http(NEXT_PUBLIC_BASE_SEPOLIA_RPC)`
  - Connectors: `farcasterMiniApp()`, `coinbaseWallet({ appName: 'Sudoku Mini', preference: { options: 'eoaOnly' } })`, `injected({ shimDisconnect: true })`
- Usage:
```tsx
import { Web3Provider } from '@/app/providers/wagmi'

export default function Root({ children }: { children: React.ReactNode }) {
  return <Web3Provider>{children}</Web3Provider>
}
```

### ReactQueryProvider
- Path: `app/providers/react-query.tsx`
- Export: `export function ReactQueryProvider({ children })`
- Provides `QueryClientProvider` required by wagmi v2.
- Usage:
```tsx
import { ReactQueryProvider } from '@/app/providers/react-query'

<ReactQueryProvider>{children}</ReactQueryProvider>
```

### MiniAppReady
- Path: `app/providers/miniapp.ts`
- Export: `export function MiniAppReady()`
- Calls `@farcaster/miniapp-sdk` `sdk.actions.ready()` on mount.
- Use at the root once:
```tsx
import { MiniAppReady } from '@/app/providers/miniapp'

<MiniAppReady />
```

