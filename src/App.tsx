import { useState, useEffect } from 'react'
import Cell from './components/Cell'
import './App.css'
import { generateField, floodReveal, getNeighbors, checkWin, chordClick } from './game/Helpers'

export type CellType = {
  animating: boolean
  isMine: boolean
  isRevealed: boolean
  isFlagged: boolean
  adjacent: number
  highlighted?: boolean
}

type Difficulty = {
  mines: number
  name: string
  cols: number
  rows: number
}

export default function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>({
    mines: 9,
    name: 'beginner',
    cols: 9,
    rows: 9,
  })
  const [field, setField] = useState<CellType[]>(
    () => generateField(difficulty.cols, difficulty.rows, difficulty.mines)
  )
  const [started, setStarted] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [flagsUsed, setFlagsUsed] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [gameWin, setGameWin] = useState(false)

  const { cols, rows, mines } = difficulty

  useEffect(() => {
    if (!started) return
    const timer = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(timer)
  }, [started])

  function resetGame(diff: Difficulty) {
    setDifficulty(diff)
    setStarted(false)
    setSeconds(0)
    setFlagsUsed(0)
    setGameOver(false)
    setGameWin(false)
    setField(generateField(diff.cols, diff.rows, diff.mines))
  }

  function handleClick(index: number) {
    if (gameOver || gameWin) return

    setField(prev => {
      let next = structuredClone(prev)

      // Safe first click
      if (!started) {
        next = generateField(cols, rows, mines, index)
        setStarted(true)
      }

      const cell = next[index]
      if (cell.isRevealed || cell.isFlagged) return next

      if (cell.isMine) {
        next.forEach(c => (c.isRevealed = true))
        setGameOver(true)
        return next
      }

      floodReveal(next, index, cols, rows)

      if (checkWin(next)) {
        next.forEach(c => (c.isRevealed = true))
        setGameWin(true)
      }

      return next
    })
  }

  function handleRightClick(index: number) {
    if (gameOver || gameWin) return

    setField(prev => {
      const next = structuredClone(prev)
      const cell = next[index]
      if (!cell.isRevealed) {
        cell.isFlagged = !cell.isFlagged
        setFlagsUsed(next.filter(c => c.isFlagged).length)
      }
      return next
    })
  }

  function handleMiddleClick(index: number) {
    if (gameOver || gameWin) return
    setField(prev => {
      const next = structuredClone(prev)
      const cell = next[index]

      // Chording
      if (cell.isRevealed && cell.adjacent > 0) {
        chordClick(next, index, cols, rows)
      } else {
        getNeighbors(index, cols, rows).forEach(n => {
          if (!next[n].isRevealed) next[n].highlighted = true
        })
      }

      if (checkWin(next)) {
        next.forEach(c => (c.isRevealed = true))
        setGameWin(true)
      }

      return next
    })
  }

  function handleMiddleRelease() {
    setField(prev => {
      const next = structuredClone(prev)
      next.forEach(c => (c.highlighted = false))
      return next
    })
  }

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <ul className="flex gap-4 cursor-pointer">
        <li onClick={() => resetGame({ mines: 9, name: 'beginner', cols: 9, rows: 9 })}>Beginner</li>
        <li onClick={() => resetGame({ mines: 40, name: 'advanced', cols: 16, rows: 16 })}>Advanced</li>
        <li onClick={() => resetGame({ mines: 99, name: 'pro', cols: 22, rows: 22 })}>Pro</li>
      </ul>

      <div className="flex justify-between w-[50%] items-center">
        <div>Timer: {seconds}s</div>
        <button
          onClick={() => resetGame(difficulty)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer"
        >
          {!started || gameOver || gameWin ? 'Play' : 'Restart'}
        </button>
        <div>Mines left: {mines - flagsUsed}</div>
      </div>

      {gameOver && <div className="text-red-600 text-lg font-bold mt-2">Game Over 💥</div>}
      {gameWin && <div className="text-green-600 text-lg font-bold mt-2">You Win! 🎉</div>}

      <div
        className="board grid gap-1 aspect-square mt-2"
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`
        }}
      >
        {field.map((cell, i) => (
          <Cell
            key={i}
            cell={cell}
            onClick={() => handleClick(i)}
            onRightClick={() => handleRightClick(i)}
            onMiddleClick={() => handleMiddleClick(i)}
            onMiddleRelease={handleMiddleRelease}
          />
        ))}
      </div>
    </div>
  )
}
