import type { CellType } from '../App'

export function generateField(
  cols: number,
  rows: number,
  mines: number,
  safeIndex?: number
): CellType[] {
  const size = cols * rows
  const field: CellType[] = Array.from({ length: size }, () => ({
    isMine: false,
    isRevealed: false,
    isFlagged: false,
    adjacent: 0,
    highlighted: false,
    animating: false,
  }))

  const banned = new Set<number>()
  if (safeIndex !== undefined) {
    banned.add(safeIndex)
    getNeighbors(safeIndex, cols, rows).forEach(n => banned.add(n))
  }

  let placed = 0
  while (placed < mines) {
    const i = Math.floor(Math.random() * size)
    if (!field[i].isMine && !banned.has(i)) {
      field[i].isMine = true
      placed++
    }
  }

  for (let i = 0; i < size; i++) {
    field[i].adjacent = getNeighbors(i, cols, rows).filter(n => field[n].isMine).length
  }

  return field
}

export function getNeighbors(index: number, cols: number, rows: number) {
  const x = index % cols
  const y = Math.floor(index / cols)
  const res: number[] = []

  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      if (dx === 0 && dy === 0) continue
      const nx = x + dx
      const ny = y + dy
      if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
        res.push(ny * cols + nx)
      }
    }
  }
  return res
}

export function floodReveal(field: CellType[], start: number, cols: number, rows: number) {
  const stack = [start]

  while (stack.length) {
    const i = stack.pop()!
    const cell = field[i]
    if (cell.isRevealed || cell.isMine) continue

    cell.isRevealed = true
    cell.highlighted = false
    cell.animating = true

    if (cell.adjacent === 0) {
      getNeighbors(i, cols, rows).forEach(n => {
        if (!field[n].isRevealed) stack.push(n)
      })
    }
  }
}

export function chordClick(field: CellType[], index: number, cols: number, rows: number) {
  const neighbors = getNeighbors(index, cols, rows)
  const cell = field[index]

  const flaggedCount = neighbors.filter(n => field[n].isFlagged).length

  if (flaggedCount === cell.adjacent) {
    neighbors.forEach(n => {
      if (!field[n].isRevealed && !field[n].isFlagged) {
        floodReveal(field, n, cols, rows)
      }
    })
  }
}

export function checkWin(field: CellType[]): boolean {
  return field.every(cell => cell.isMine || cell.isRevealed)
}
