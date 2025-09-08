## Scripts

All scripts run with Hardhat and expect network configuration in `hardhat.config.ts` (Base Sepolia). Ensure environment variables are set.

### Deploy token
- Path: `scripts/deploy.ts`
- Env: `DEPLOYER_KEY`, `BASE_SEPOLIA_RPC` (optional, defaults to sepolia.base.org)
- Run:
```bash
npx hardhat run scripts/deploy.ts --network base_sepolia
```
- Output: contract address. Save to `TOKEN_ADDRESS` for API and client use.

### Grant signer role
- Path: `scripts/grant-signer.ts`
- Env: `TOKEN_ADDRESS`, `SIGNER_ADDRESS`
- Run:
```bash
npx hardhat run scripts/grant-signer.ts --network base_sepolia
```

### Send ETH (optional)
- Path: `scripts/send-op-tx.ts`
- Env: `TO`, `AMOUNT_ETH` (default 0.001)
- Run:
```bash
TO=0x... AMOUNT_ETH=0.001 npx hardhat run scripts/send-op-tx.ts --network base_sepolia
```

