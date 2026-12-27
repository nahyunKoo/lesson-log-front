import { getCharacterLook } from './characterLook'
import { getFaceUrl } from './characterSprite'

interface CharacterFaceProps {
  studentId: string
  className?: string
}

export function CharacterFace({ studentId, className = '' }: CharacterFaceProps) {
  return (
    <img
      alt=""
      src={getFaceUrl(getCharacterLook(studentId))}
      className={`h-9 w-[30px] shrink-0 [image-rendering:pixelated] ${className}`}
    />
  )
}
