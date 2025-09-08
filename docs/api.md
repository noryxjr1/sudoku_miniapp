## API Endpoints

### POST /api/verify
- Path: `app/api/verify/route.ts`
- Runtime: Node.js (`export const runtime = 'nodejs'`)
- Purpose: Validates a Sudoku solution and returns a signed claim payload for on-chain mint via `claimWithSig`.

Request JSON body:
```json
{
  "level": "easy|normal|hard",
  "puzzleId": "<string like easy-1>",
  "grid": "<81-char string of digits 1-9>",
  "userAddress": "0x..."
}
```

Success response (200):
```json
{
  "ok": true,
  "claim": {
    "to": "0x...",
    "puzzleId": "0x<bytes32>",
    "exp": "<unix seconds>",
    "nonce": "0x<bytes32>",
    "amount": "<uint256>",
    "chainId": 84532,
    "contractAddr": "0x..."
  },
  "sig": "0x..."
}
```

Error responses:
- 400: `{ ok: false, error: 'bad request' | 'seed mismatch' | 'invalid sudoku' | 'wrong solution' }`
- 404: `{ ok: false, error: 'not found' }`
- 500: `{ ok: false, error: 'server not configured' | 'internal error' }`

Validation performed:
- Level and puzzle existence via `getPuzzle(level, puzzleId)`
- Seed-respect (`checkSeedRespect(seed, grid)`) and full validity (`isValidSudokuSolution(grid)`) and exact match with solution

Environment variables (required):
- `TOKEN_ADDRESS` — deployed `SudokuRewardToken` address
- `SIGNER_KEY` — hex private key without `0x` (API adds prefix); used to sign claim message

Claim format and signature:
- Encoded tuple: `(to, puzzleId, exp, nonce, amount, chainId, contractAddr)`
- Hash: `keccak256(encodeAbiParameters(types, tuple))`
- Signature: EOA `signMessage({ message: { raw: hash } })`

Client usage example:
```ts
const res = await fetch('/api/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ level, puzzleId, grid, userAddress }) })
const { claim, sig } = await res.json()
```

