## Library utilities

### isValidSudokuSolution(grid: string): boolean
- Path: `lib/sudoku.ts`
- Validates a complete 9x9 Sudoku string (length 81) where each row, column, and 3x3 box contains digits 1..9 exactly once.
- Returns `false` if length != 81 or any non-1..9 character is present.
- Example:
```ts
import { isValidSudokuSolution } from '@/lib/sudoku'

isValidSudokuSolution('...81 chars...') // => true/false
```

### checkSeedRespect(seed: string, attempt: string): boolean
- Path: `lib/sudoku.ts`
- Ensures that any fixed cell in `seed` (non '.') matches the corresponding value in `attempt`.
- Both strings must be 81 characters.
- Example:
```ts
import { checkSeedRespect } from '@/lib/sudoku'

checkSeedRespect(seed, attempt) // => true/false
```

