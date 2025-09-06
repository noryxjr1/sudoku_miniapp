export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { getPuzzle, type Level } from '@/data/puzzles'
import { checkSeedRespect, isValidSudokuSolution } from '@/lib/sudoku'
import {
  keccak256,
  encodeAbiParameters,
  parseAbiParameters,
  type Address,
  type Hex,
} from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { randomUUID as nodeRandomUUID } from 'node:crypto'

const TOKEN_ADDRESS_ENV = process.env.TOKEN_ADDRESS
const SIGNER_KEY_ENV = process.env.SIGNER_KEY

const TOKEN_ADDRESS = (TOKEN_ADDRESS_ENV ?? '') as Address
const SIGNER_KEY = (`0x${SIGNER_KEY_ENV ?? ''}`) as Hex

const CLAIM_AMOUNT = 10n * 10n ** 18n
const CHAIN_ID = 84532n // Base Sepolia
const EXP_SECONDS = 10 * 60

type VerifyBody = {
  level: Level
  puzzleId: string
  grid: string
  userAddress: Address
}

function isLevel(v: unknown): v is Level {
  return v === 'easy' || v === 'normal' || v === 'hard'
}

function parseBody(u: unknown): VerifyBody | null {
  if (typeof u !== 'object' || u === null) return null
  const obj = u as Record<string, unknown>
  if (!isLevel(obj.level)) return null
  if (typeof obj.puzzleId !== 'string') return null
  if (typeof obj.grid !== 'string' || obj.grid.length !== 81) return null
  if (typeof obj.userAddress !== 'string') return null
  return {
    level: obj.level,
    puzzleId: obj.puzzleId,
    grid: obj.grid,
    userAddress: obj.userAddress as Address,
  }
}

type ClaimWire = {
  to: Address
  puzzleId: Hex
  exp: string
  nonce: Hex
  amount: string
  chainId: number
  contractAddr: Address
}

type OkRes = { ok: true; claim: ClaimWire; sig: Hex }
type ErrRes = { ok: false; error: string }

export async function POST(req: NextRequest) {
  try {
    if (!TOKEN_ADDRESS || !SIGNER_KEY || SIGNER_KEY.length < 66) {
      return NextResponse.json<ErrRes>(
        { ok: false, error: 'server not configured' },
        { status: 500 },
      )
    }

    const bodyUnknown: unknown = await req.json()
    const body = parseBody(bodyUnknown)
    if (!body) {
      return NextResponse.json<ErrRes>(
        { ok: false, error: 'bad request' },
        { status: 400 },
      )
    }

    let p: ReturnType<typeof getPuzzle>
    try {
      p = getPuzzle(body.level, body.puzzleId)
    } catch {
      return NextResponse.json<ErrRes>(
        { ok: false, error: 'not found' },
        { status: 404 },
      )
    }

    if (!checkSeedRespect(p.seed, body.grid)) {
      return NextResponse.json<ErrRes>(
        { ok: false, error: 'seed mismatch' },
        { status: 400 },
      )
    }
    if (!isValidSudokuSolution(body.grid)) {
      return NextResponse.json<ErrRes>(
        { ok: false, error: 'invalid sudoku' },
        { status: 400 },
      )
    }
    if (body.grid !== p.solution) {
      return NextResponse.json<ErrRes>(
        { ok: false, error: 'wrong solution' },
        { status: 400 },
      )
    }

    const account = privateKeyToAccount(SIGNER_KEY)
    const exp = BigInt(Math.floor(Date.now() / 1000) + EXP_SECONDS)
    const rawUuid = typeof nodeRandomUUID === 'function' ? nodeRandomUUID() : fallbackUuid()
    const nonce = (`0x${rawUuid.replace(/-/g, '').padEnd(64, '0')}`) as Hex

    const types = parseAbiParameters(
      'address to, bytes32 puzzleId, uint256 exp, bytes32 nonce, uint256 amount, uint256 chainId, address contractAddr',
    )
    const tuple = [
      body.userAddress,
      toBytes32(p.id),
      exp,
      nonce,
      CLAIM_AMOUNT,
      CHAIN_ID,
      TOKEN_ADDRESS,
    ] as const
    const hash = keccak256(encodeAbiParameters(types, tuple))
    const sig = (await account.signMessage({ message: { raw: hash } })) as Hex

    const payload: OkRes = {
      ok: true,
      claim: {
        to: body.userAddress,
        puzzleId: toBytes32(p.id),
        exp: exp.toString(),
        nonce,
        amount: CLAIM_AMOUNT.toString(),
        chainId: Number(CHAIN_ID),
        contractAddr: TOKEN_ADDRESS,
      },
      sig,
    }
    return NextResponse.json<OkRes>(payload)
  } catch (e: unknown) {
    console.error(e)
    return NextResponse.json<ErrRes>(
      { ok: false, error: 'internal error' },
      { status: 500 },
    )
  }
}

function toBytes32(s: string): Hex {
  const enc = new TextEncoder().encode(s)
  const hex = Array.from(enc).map(b => b.toString(16).padStart(2, '0')).join('').padEnd(64, '0')
  return (`0x${hex}`) as Hex
}

function fallbackUuid(): string {
  const g = globalThis as {
    crypto?: { getRandomValues?: (arr: Uint8Array) => void; randomUUID?: () => string }
  }
  if (g.crypto?.randomUUID) return g.crypto.randomUUID()
  const bytes = new Uint8Array(16)
  g.crypto?.getRandomValues?.(bytes)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const toHex = (n: number) => n.toString(16).padStart(2, '0')
  const hex = Array.from(bytes, toHex).join('')
  return f"{hex[:8]}-{hex[8:12]}-{hex[12:16]}-{hex[16:20]}-{hex[20:]}"
}
