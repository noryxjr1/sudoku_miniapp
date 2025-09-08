## Components

### ConnectButton
- Path: `components/ConnectButton.tsx`
- Export: `export function ConnectButton()`
- Purpose: Wallet connect/disconnect UI for Base Sepolia with Farcaster Mini App and Coinbase/Base Wallet support.
- Behavior:
  - Shows connect buttons when disconnected (Farcaster and Coinbase/Base Wallet if available).
  - Shows connected address when connected, with network switch to Base Sepolia and a disconnect button.
- Dependencies: `wagmi` hooks (`useConnect`, `useDisconnect`, `useAccount`, `useChainId`, `useSwitchChain`).
- Example:
```tsx
import { ConnectButton } from '@/components/ConnectButton'

export default function Home() {
  return (
    <main>
      <ConnectButton />
    </main>
  )
}
```

### SudokuGrid
- Path: `components/SudokuGrid.tsx`
- Export: `export function SudokuGrid(props)`
- Props:
  - `seed: string` — 81 chars grid with '.' for empty (fixed cells derived from this)
  - `value: string` — current 81-char grid state
  - `onChange: (next: string) => void` — called with updated grid
- Purpose: 9x9 grid input, enforces digits 1-9, respects fixed cells from `seed`.
- Example:
```tsx
import { useState } from 'react'
import { SudokuGrid } from '@/components/SudokuGrid'

export function Puzzle({ seed }: { seed: string }) {
  const [grid, setGrid] = useState(seed)
  return <SudokuGrid seed={seed} value={grid} onChange={setGrid} />
}
```

### ClaimButton
- Path: `app/(game)/play/[level]/[id]/ui/ClaimButton.tsx` (re-exported from `app/play/easy/easy-1/ui/ClaimButton.tsx` for sample page)
- Exports:
  - `export function ClaimButton({ claim, sig })`
  - `export type ClaimStruct`
- Purpose: Calls the token contract `claimWithSig` with provided claim and signature.
- Requirements: User must be connected on Base Sepolia and `claim.contractAddr` must be the deployed token address.
- Example:
```tsx
import type { Hex } from 'viem'
import { ClaimButton, type ClaimStruct } from '@/app/(game)/play/[level]/[id]/ui/ClaimButton'

const claim: ClaimStruct = {
  to: '0x...',
  puzzleId: '0x...',
  exp: 0n,
  nonce: '0x...',
  amount: 10n * 10n ** 18n,
  chainId: 84532n,
  contractAddr: '0x...'
}

export function Claim() {
  const sig: Hex = '0x...'
  return <ClaimButton claim={claim} sig={sig} />
}
```

