import hre from 'hardhat'
import type { Abi } from 'viem'

async function main() {
  const artifact = await hre.artifacts.readArtifact('SudokuRewardToken')
  const [wallet] = await hre.viem.getWalletClients()
  const publicClient = await hre.viem.getPublicClient()

  const hash = await wallet.deployContract({
    abi: artifact.abi as Abi,
    bytecode: artifact.bytecode as `0x${string}`,
    args: [],
  })

  const receipt = await publicClient.waitForTransactionReceipt({ hash })
  if (!receipt.contractAddress) throw new Error('No contractAddress in receipt')
  console.log('SDKP deployed:', receipt.contractAddress)
}

main().catch((e) => { console.error(e); process.exit(1) })
