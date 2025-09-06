// Validate full Sudoku (rows, cols, 3x3 boxes contain 1..9 exactly once)
export function isValidSudokuSolution(grid: string): boolean {
  if (!grid || grid.length !== 81) return false
  const rows: string[] = []
  const cols: string[] = Array.from({ length: 9 }, () => '')
  const boxes: string[] = Array.from({ length: 9 }, () => '')

  for (let r = 0; r < 9; r++) {
    let row = ''
    for (let c = 0; c < 9; c++) {
      const v = grid[r * 9 + c]
      if (!/[1-9]/.test(v)) return false
      row += v
      cols[c] += v
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3)
      boxes[b] += v
    }
    rows.push(row)
  }
  const ok = (s: string) => new Set(s.split('')).size === 9
  return rows.every(ok) && cols.every(ok) && boxes.every(ok)
}

// Ensure attempt respects fixed cells in seed
export function checkSeedRespect(seed: string, attempt: string): boolean {
  if (seed.length !== 81 || attempt.length !== 81) return false
  for (let i = 0; i < 81; i++) {
    if (seed[i] !== '.' && seed[i] !== attempt[i]) return false
  }
  return true
}
