import hre from 'hardhat'
import type { Address } from 'viem'

async function main() {
  const addr = process.env.TOKEN_ADDRESS as Address
  const signer = process.env.SIGNER_ADDRESS as Address
  if (!addr) throw new Error('TOKEN_ADDRESS env required')
  if (!signer) throw new Error('SIGNER_ADDRESS env required')

  const token = await hre.viem.getContractAt('SudokuRewardToken', addr)
  const hash = await token.write.grantSigner([signer])
  console.log('grantSigner tx:', hash)
}

main().catch((e) => { console.error(e); process.exit(1) })
