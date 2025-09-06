'use client'
import { useWriteContract, useAccount } from 'wagmi'
import type { Address, Hex } from 'viem'
import { ABI } from '@/abi/SudokuRewardToken'

export type ClaimStruct = {
  to: Address
  puzzleId: Hex
  exp: bigint
  nonce: Hex
  amount: bigint
  chainId: bigint
  contractAddr: Address
}

export function ClaimButton({ claim, sig }: { claim: ClaimStruct; sig: Hex }) {
  const { isConnected } = useAccount()
  const { writeContract, isPending } = useWriteContract()

  if (!isConnected) return <div>ウォレットを接続してください</div>

  return (
    <button
      disabled={isPending}
      onClick={() =>
        writeContract({
          abi: ABI,
          address: claim.contractAddr,
          functionName: 'claimWithSig',
          args: [claim, sig],
        })
      }
    >
      {isPending ? '請求中…' : '報酬を受け取る（Base Sepolia）'}
    </button>
  )
}
