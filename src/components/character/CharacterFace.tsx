import type { Character } from '../../types/character'
import { getCharacterLook } from './characterLook'
import { getFaceUrl } from './characterSprite'

interface CharacterFaceProps {
  character: Character
  className?: string
}

export function CharacterFace({ character, className = '' }: CharacterFaceProps) {
  return (
    <img
      alt=""
      src={getFaceUrl(getCharacterLook(character))}
      className={`h-9 w-[30px] shrink-0 [image-rendering:pixelated] ${className}`}
    />
  )
}
