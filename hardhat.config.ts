import 'dotenv/config'
import { HardhatUserConfig } from 'hardhat/config'
import '@nomicfoundation/hardhat-viem'

const DEPLOYER = process.env.DEPLOYER_KEY ? [process.env.DEPLOYER_KEY] : []

const config: HardhatUserConfig = {
  solidity: '0.8.24',
  networks: {
    base_sepolia: {
      type: 'http',
      url: process.env.BASE_SEPOLIA_RPC ?? 'https://sepolia.base.org',
      chainId: 84532,
      accounts: DEPLOYER,
    },
  },
}

export default config
