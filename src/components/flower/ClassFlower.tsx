import Bloom from './Bloom'
import Bud from './Bud'
import PetalPop from './PetalPop'
import Sprout from './Sprout'
import type { GroupColor } from '../../types/group'

// design-spec.md 4-2: 새싹(수업 전) → 흔들리는 봉오리(수업 끝, 일지 전) →
// 활짝 핀 꽃(일지 완료). 놓친 일지는 바랜 봉오리.
export type FlowerState = 'sprout' | 'bud' | 'bloom' | 'missed'

interface ClassFlowerProps {
  color: GroupColor
  state: FlowerState
  size?: number
  justBloomed?: boolean
}

function ClassFlower({ color, state, size = 40, justBloomed = false }: ClassFlowerProps) {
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

export default ClassFlower
