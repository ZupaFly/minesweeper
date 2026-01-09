import type { CellType } from '../App'

export interface CellProps {
  cell: CellType
  onClick: () => void
  onRightClick?: () => void
  onMiddleClick?: () => void
  onMiddleRelease?: () => void
}
