'use client'
import { useMemo } from 'react'

type Props = {
  seed: string // 81 chars '.' = empty
  value: string
  onChange: (v: string) => void
}

export function SudokuGrid({ seed, value, onChange }: Props) {
  const cells = useMemo(() => value.split(''), [value])
  const fixed = useMemo(() => seed.split('').map((c) => c !== '.'), [seed])

  function setCell(i: number, v: string) {
    if (fixed[i]) return
    const d = v.replace(/[^1-9]/g, '')
    const next = [...cells]
    next[i] = d || '.'
    onChange(next.join(''))
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 36px)', gap: 4 }}>
      {cells.map((c, i) => (
        <input
          key={i}
          value={c === '.' ? '' : c}
          onChange={(e) => setCell(i, e.target.value)}
          maxLength={1}
          inputMode="numeric"
          style={{
            width: 36, height: 36, textAlign: 'center',
            fontSize: 18, border: '1px solid #ccc', borderRadius: 4,
            background: fixed[i] ? '#f3f3f3' : '#fff'
          }}
        />
      ))}
    </div>
  )
}
