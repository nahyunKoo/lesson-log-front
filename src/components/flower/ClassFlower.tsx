import { Bloom } from './Bloom'
import { Bud } from './Bud'
import { PetalPop } from './PetalPop'
import { Sprout } from './Sprout'
import type { FlowerState } from '../../types/flower'
import type { GroupColor } from '../../types/group'

interface ClassFlowerProps {
  color: GroupColor
  state: FlowerState
  size?: number
  justBloomed?: boolean
}

export function ClassFlower({ color, state, size = 40, justBloomed = false }: ClassFlowerProps) {
  if (state === 'sprout') return <Sprout color={color} size={size} />
  if (state === 'missed') return <Bud color={color} size={size} faded animate={false} />
  if (state === 'bud') return <Bud color={color} size={size} />

  return (
    <span className="relative inline-block" style={{ width: size, height: size }}>
      <Bloom color={color} size={size} justBloomed={justBloomed} />
      {justBloomed && <PetalPop color={color} />}
    </span>
  )
}
