import type { CellProps } from "../types/celltype"
import { useRef } from "react"

export default function Cell({
  cell,
  onClick,
  onRightClick,
  onMiddleClick,
  onMiddleRelease,
}: CellProps) {

  const touchTimeout = useRef<number | null>(null)

  return (
    <div
      onClick={onClick}
      onContextMenu={e => {
        e.preventDefault()
        onRightClick?.()
      }}
      onMouseDown={e => {
        if (e.button === 1) onMiddleClick?.()
      }}
      onMouseUp={onMiddleRelease}
      onTouchStart={() => {
        touchTimeout.current = window.setTimeout(() => onRightClick?.(), 500)
      }}
      onTouchEnd={() => {
        if (touchTimeout.current) {
          clearTimeout(touchTimeout.current)
          touchTimeout.current = null
        }
      }}
      className={`
        w-6 h-6 border flex items-center justify-center text-sm
        cursor-pointer select-none
        transition-all duration-150
        ${cell.isRevealed ? 'bg-gray-500 scale-105 animate-cell-reveal' : 'bg-gray-100'}
        ${cell.isFlagged && !cell.isRevealed ? 'bg-yellow-200' : ''}
        ${cell.highlighted ? 'bg-yellow-300' : ''}
      `}
    >
      {cell.isRevealed && cell.isMine && '💣'}
      {cell.isRevealed && !cell.isMine && cell.adjacent > 0 && cell.adjacent}
      {!cell.isRevealed && cell.isFlagged && '🚩'}
    </div>
  )
}
