export type Level = 'easy'|'normal'|'hard'
export type Puzzle = { id: string; seed: string; solution: string }

// A known complete Sudoku solution (fixed)
const SOL = '534678912672195348198342567859761423426853791713924856961537284287419635345286179'

function seededRng(seed: string) {
  let x = 0x9e3779b9
  for (let i = 0; i < seed.length; i++) {
    x ^= seed.charCodeAt(i) + ((x << 7) | 0) + (x >>> 3)
    x |= 0
  }
  return () => {
    x ^= x << 13; x |= 0
    x ^= x >>> 17; x |= 0
    x ^= x << 5;  x |= 0
    return (x >>> 0) / 0xffffffff
  }
}

function makeSeed(solution: string, keepCount: number, seed: string) {
  const rng = seededRng(seed)
  const idx = Array.from({ length: 81 }, (_, i) => i)
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const t = idx[i]; idx[i] = idx[j]; idx[j] = t
  }
  const keep = new Set(idx.slice(0, keepCount))
  const chars = solution.split('').map((ch, i) => (keep.has(i) ? ch : '.'))
  return chars.join('')
}

function buildLevel(level: Level, keep: number): Puzzle[] {
  return Array.from({ length: 5 }, (_, k) => {
    const id = `${level}-${k + 1}`
    const seed = makeSeed(SOL, keep, id)
    return { id, seed, solution: SOL }
  })
}

export const puzzles: Record<Level, Puzzle[]> = {
  easy: buildLevel('easy', 40),
  normal: buildLevel('normal', 32),
  hard: buildLevel('hard', 26)
}

export function getPuzzle(level: string, id: string): Puzzle {
  const lv = (level as Level)
  const list = puzzles[lv]
  if (!list) throw new Error('level not found')
  const p = list.find((x) => x.id === id)
  if (!p) throw new Error('puzzle not found')
  return p
}
