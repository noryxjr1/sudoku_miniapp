## Data layer

### Types
- `Level` — union `'easy' | 'normal' | 'hard'`
- `Puzzle` — `{ id: string; seed: string; solution: string }`

### puzzles
- Path: `data/puzzles.ts`
- Export: `export const puzzles: Record<Level, Puzzle[]>`
- Contains 5 deterministic puzzles per level, generated from a fixed solution with varying revealed cells.

### getPuzzle(level: string, id: string): Puzzle
- Path: `data/puzzles.ts`
- Returns a `Puzzle` for given level and id, or throws if not found.
- Example:
```ts
import { getPuzzle } from '@/data/puzzles'

const p = getPuzzle('easy', 'easy-1')
console.log(p.seed, p.solution)
```

