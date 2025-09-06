'use client'

import { useState, useMemo } from 'react'
import { useAccount } from 'wagmi'
import type { Address, Hex } from 'viem'
import { SudokuGrid } from '@/components/SudokuGrid'
import { getPuzzle } from '@/data/puzzles'
import { ClaimButton, type ClaimStruct } from './ui/ClaimButton'

type ClaimWire = {
  to: Address
  puzzleId: Hex
  exp: string | number | bigint
  nonce: Hex
  amount: string | number | bigint
  chainId: number | string | bigint
  contractAddr: Address
}
type VerifyOk = { ok: true; claim: ClaimWire; sig: Hex }
type VerifyNg = { ok: false; error?: string }
type VerifyResp = VerifyOk | VerifyNg

const P = getPuzzle('easy', 'easy-1')

export default function Page() {
  const [grid, setGrid] = useState<string>(P.seed)
  const [result, setResult] = useState<{ claim: ClaimStruct; sig: Hex } | null>(null)
  const [cleared, setCleared] = useState(false)
  const { address, isConnected } = useAccount()

  const canSubmit = useMemo(() => grid.length === 81, [grid])

  async function verify() {
    if (!isConnected || !address) {
      alert('ウォレットを接続してください')
      return
    }
    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ level: 'easy', puzzleId: 'easy-1', grid, userAddress: address }),
      })
      const text = await res.text()
      let parsed: unknown = {}
      try { parsed = text ? JSON.parse(text) : {} } catch {
        throw new Error(`サーバー応答が不正です（JSONではありません）: ${text.slice(0,120)}…`)
      }
      const data = parsed as VerifyResp
      if (!res.ok || !('ok' in data) || !data.ok) {
        const msg = (!('ok' in data) || data.ok) ? `HTTP ${res.status}` : (data as VerifyNg).error ?? '検証に失敗しました'
        throw new Error(msg)
      }
      const w = (data as VerifyOk).claim
      const claim: ClaimStruct = {
        to: w.to,
        puzzleId: w.puzzleId,
        exp: BigInt(w.exp),
        nonce: w.nonce,
        amount: BigInt(w.amount),
        chainId: BigInt(w.chainId),
        contractAddr: w.contractAddr,
      }
      setResult({ claim, sig: (data as VerifyOk).sig })
      setCleared(true)
    } catch (e) {
      console.error('[verify] failed', e)
      setCleared(false)
      setResult(null)
      alert(`検証に失敗しました: ${(e as Error).message}`)
    }
  }

  return (
    <main>
      <h1>easy-1 — EASY</h1>
      <SudokuGrid seed={P.seed} value={grid} onChange={setGrid} />
      <button onClick={verify} disabled={!canSubmit} style={{ marginTop: 16 }}>検証</button>

      {cleared && (
        <div role="status" style={{ marginTop: 16, padding: 12, borderRadius: 8, background: '#f0fdf4', border: '1px solid #86efac' }}>
          🎉 クリア！報酬を受け取れます
        </div>
      )}

      {result && (
        <div style={{ marginTop: 16 }}>
          <ClaimButton claim={result.claim} sig={result.sig} />
        </div>
      )}
    </main>
  )
}
