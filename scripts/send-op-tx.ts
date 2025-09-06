import hre from 'hardhat'
import { parseEther, type Address, type Chain } from 'viem'

async function main() {
  const to = process.env.TO as Address
  const amtEth = process.env.AMOUNT_ETH ?? '0.001'
  if (!to) throw new Error('TO env required (recipient address)')

  const wallets = await hre.viem.getWalletClients()
  if (wallets.length === 0) {
    throw new Error('No wallet client. Check DEPLOYER_KEY / networks.accounts in hardhat.config.ts')
  }
  const wallet = wallets[0]
  if (!wallet.account) {
    throw new Error('Wallet has no account. Ensure the network has accounts configured.')
  }

  const publicClient = await hre.viem.getPublicClient()
  const chain: Chain | undefined = wallet.chain ?? publicClient.chain

  console.log('From:', wallet.account.address)
  console.log('To  :', to)
  console.log('Net :', await publicClient.getChainId())

  const hash = await wallet.sendTransaction({
    account: wallet.account,
    chain,
    to,
    value: parseEther(amtEth),
  })
  console.log('tx  :', hash)

  const receipt = await publicClient.waitForTransactionReceipt({ hash })
  console.log('status:', receipt.status, 'block:', receipt.blockNumber)
}

main().catch((e) => { console.error(e); process.exit(1) })
