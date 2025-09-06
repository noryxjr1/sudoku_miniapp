import type { Abi } from 'viem'
export const ABI = [
  {
    "type": "function",
    "name": "claimWithSig",
    "stateMutability": "nonpayable",
    "inputs": [
      {
        "name": "c",
        "type": "tuple",
        "components": [
          { "name": "to", "type": "address" },
          { "name": "puzzleId", "type": "bytes32" },
          { "name": "exp", "type": "uint256" },
          { "name": "nonce", "type": "bytes32" },
          { "name": "amount", "type": "uint256" },
          { "name": "chainId", "type": "uint256" },
          { "name": "contractAddr", "type": "address" }
        ]
      },
      { "name": "sig", "type": "bytes" }
    ],
    "outputs": []
  }
] as const satisfies Abi
