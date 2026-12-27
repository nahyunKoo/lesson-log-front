import type { CharacterLook } from '../../types/character'
import { animalShapes } from './shapes/animalShapes'
import { basicShapes } from './shapes/basicShapes'
import type { CharacterShape } from './shapes/geometry'
import { thingShapes } from './shapes/thingShapes'

export const CHARACTER_SHAPES: Record<CharacterLook['shape'], CharacterShape> = {
  ...basicShapes,
  ...animalShapes,
  ...thingShapes,
}
