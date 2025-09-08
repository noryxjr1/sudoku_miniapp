## Smart contract: SudokuRewardToken

- Path: `contracts/SudokuRewardToken.sol`
- Standards: ERC20, AccessControl. Uses OpenZeppelin and ECDSA.
- Symbol/Name: SDKP / Sudoku Points

### Roles
- `DEFAULT_ADMIN_ROLE`: contract admin
- `SIGNER_ROLE`: addresses allowed to sign claims that users can redeem

### Struct Claim
```solidity
struct Claim {
  address to;
  bytes32 puzzleId;
  uint256 exp;
  bytes32 nonce;
  uint256 amount;
  uint256 chainId;
  address contractAddr;
}
```

### claimWithSig(Claim c, bytes sig)
- Requirements:
  - `block.timestamp <= c.exp`
  - `c.to == msg.sender`
  - `c.chainId == block.chainid && c.contractAddr == address(this)`
  - `usedNonces[c.nonce] == false`
  - `claimed[msg.sender][c.puzzleId] == false`
  - `recover(sig)` has `SIGNER_ROLE`
- Effects:
  - Marks `nonce` as used and `puzzleId` as claimed for `msg.sender`
  - Mints `c.amount` to `c.to`

### grantSigner(address s)
- Only admin. Grants `SIGNER_ROLE` to `s`.

### ABI usage (client)
- Path: `abi/SudokuRewardToken.ts` exports `ABI` typed with `satisfies Abi`.
- Call example with wagmi:
```ts
import { useWriteContract } from 'wagmi'
import { ABI } from '@/abi/SudokuRewardToken'

writeContract({
  abi: ABI,
  address: claim.contractAddr,
  functionName: 'claimWithSig',
  args: [claim, sig],
})
```

### Server-side signing format
- Hash: keccak256(abi.encode(Claim tuple))
- Signature: `eth_sign` over the hash (EIP-191 personal sign). Contract uses `toEthSignedMessageHash().recover(sig)`.

