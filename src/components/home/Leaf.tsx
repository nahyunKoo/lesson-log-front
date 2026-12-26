import { LEAF_COLOR, STEM_COLOR } from '../flower/palette'
import { LEAF_SHAPES, type LeafKind } from './greeneryGeometry'

interface LeafProps {
  x: number
  y: number
  rot: number
  kind: LeafKind
}

export function Leaf({ x, y, rot, kind }: LeafProps) {
  const shape = LEAF_SHAPES[kind]
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={shape.d} fill={LEAF_COLOR} stroke={STEM_COLOR} strokeWidth="1" />
      <path d={`M0 -2 L0 ${shape.veinY}`} stroke={STEM_COLOR} strokeWidth=".7" opacity=".6" />
    </g>
  )
}
