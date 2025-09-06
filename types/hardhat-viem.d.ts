import 'hardhat/types/runtime'
import type { PublicClient, WalletClient, Address, Abi } from 'viem'

declare module 'hardhat/types/runtime' {
  interface HardhatRuntimeEnvironment {
    viem: {
      getPublicClient(): Promise<PublicClient>
      getWalletClients(): Promise<WalletClient[]>
      getContractAt<TAbi extends Abi>(
        name: string,
        address: Address
      ): Promise<{
        read: Record<string, unknown>
        write: Record<string, (...args: any[]) => Promise<`0x${string}`>>
      }>
    }
  }
}
